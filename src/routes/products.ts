import { Router } from 'express';
import { SchemaValidationFailedException } from '@cosmoose/core';
import { Product } from '../db.js';

export const productsRouter = Router();

// POST /products — Create a product
productsRouter.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    if (err instanceof SchemaValidationFailedException) {
      res.status(400).json({ error: 'Validation failed', details: err.errors });
      return;
    }
    throw err;
  }
});

// GET /products — List with filters, sorting, and pagination
productsRouter.get('/', async (req, res) => {
  const { category, status, minPrice, maxPrice, sort, order, limit, offset } = req.query;

  const filter: Record<string, unknown> = {};

  if (category) filter.category = category;
  if (status) filter.status = status;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) (filter.price as Record<string, number>).$gte = Number(minPrice);
    if (maxPrice) (filter.price as Record<string, number>).$lte = Number(maxPrice);
  }

  let query = Product.find(filter);

  if (sort) {
    const sortOrder = order === 'desc' ? -1 : 1;
    query = query.sort({ [sort as string]: sortOrder });
  }

  if (limit) query = query.limit(Number(limit));
  if (offset) query = query.offset(Number(offset));

  const products = await query;
  res.json(products);
});

// GET /products/:id — Get by ID (cross-partition)
productsRouter.get('/:id', async (req, res) => {
  const product = await Product.findOne({ id: req.params.id });
  if (!product) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json(product);
});

// PATCH /products/:id — Partial update with $set
productsRouter.patch('/:id', async (req, res) => {
  const { category } = req.query;
  const updated = await Product.patchById(
    req.params.id,
    { $set: req.body },
    { partitionKeyValue: category as string },
  );
  if (!updated) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json(updated);
});

// POST /products/:id/restock — Increment stock with $incr
productsRouter.post('/:id/restock', async (req, res) => {
  const { category } = req.query;
  const { quantity } = req.body;
  const updated = await Product.patchById(
    req.params.id,
    { $incr: { stock: quantity } },
    { partitionKeyValue: category as string },
  );
  if (!updated) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json(updated);
});

// POST /products/:id/tags — Add a tag with $add
productsRouter.post('/:id/tags', async (req, res) => {
  const { category } = req.query;
  const { tag } = req.body;
  const updated = await Product.patchById(
    req.params.id,
    { $add: { tags: tag } },
    { partitionKeyValue: category as string },
  );
  if (!updated) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.json(updated);
});

// DELETE /products/:id — Delete a product
productsRouter.delete('/:id', async (req, res) => {
  const { category } = req.query;
  const deleted = await Product.deleteById(req.params.id, {
    partitionKeyValue: category as string,
  });
  if (!deleted) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }
  res.status(204).send();
});
