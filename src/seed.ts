import 'dotenv/config';
import { connectDB, Product, cosmoose } from './db.js';

const products = [
  {
    name: 'Wireless Mouse',
    sku: 'wm-001',
    description: 'Ergonomic wireless mouse with USB-C receiver',
    price: 29.99,
    stock: 150,
    category: 'electronics',
    tags: ['peripherals', 'wireless'],
    status: 'active',
    specs: { weight: 85, dimensions: '10x6x4 cm', color: 'black' },
  },
  {
    name: 'Mechanical Keyboard',
    sku: 'mk-002',
    description: 'RGB mechanical keyboard with Cherry MX switches',
    price: 89.99,
    stock: 45,
    category: 'electronics',
    tags: ['peripherals', 'mechanical', 'rgb'],
    status: 'active',
    specs: { weight: 950, dimensions: '44x14x4 cm', color: 'white' },
  },
  {
    name: 'USB-C Hub',
    sku: 'uch-003',
    price: 49.99,
    stock: 0,
    category: 'electronics',
    tags: ['accessories', 'usb-c'],
    status: 'active',
    specs: { weight: 120, dimensions: '12x5x2 cm' },
  },
  {
    name: 'Cotton T-Shirt',
    sku: 'cts-004',
    description: '100% organic cotton, unisex fit',
    price: 19.99,
    stock: 200,
    category: 'clothing',
    tags: ['organic', 'unisex', 'basics'],
    status: 'active',
    specs: { weight: 180, dimensions: 'M' },
  },
  {
    name: 'Running Shoes',
    sku: 'rs-005',
    description: 'Lightweight running shoes with foam sole',
    price: 129.99,
    stock: 30,
    category: 'clothing',
    tags: ['footwear', 'sports'],
    status: 'active',
    specs: { weight: 280, dimensions: 'US 10', color: 'navy' },
  },
  {
    name: 'Desk Lamp',
    sku: 'dl-006',
    description: 'Adjustable LED desk lamp with dimmer',
    price: 39.99,
    stock: 75,
    category: 'home',
    tags: ['lighting', 'led'],
    specs: { weight: 650, dimensions: '40x15x15 cm', color: 'silver' },
  },
];

async function seed() {
  await connectDB();
  await cosmoose.syncContainers();

  console.log('Seeding products...\n');

  for (const data of products) {
    const product = await Product.create(data);
    console.log(`  Created: ${product.name} (${product.id})`);
  }

  console.log(`\nDone! ${products.length} products seeded.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
