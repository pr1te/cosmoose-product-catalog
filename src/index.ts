import 'dotenv/config';
import express from 'express';
import { connectDB, cosmoose } from './db.js';
import { productsRouter } from './routes/products.js';

const app = express();
app.use(express.json());

app.use('/products', productsRouter);

const PORT = process.env.PORT || 3000;

async function main() {
  await connectDB();

  const report = await cosmoose.syncContainers();
  for (const result of report) {
    console.log(`Container "${result.name}": ${result.status}`);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

main().catch(console.error);
