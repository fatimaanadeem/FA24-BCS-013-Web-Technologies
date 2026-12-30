// One-time import of the Assignment 3 products into MongoDB
require('dotenv').config();
const mongoose = require('mongoose');
const { Product } = require('./models');
const products = require('./products.json');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Added ${products.length} products.`);
  await mongoose.disconnect();
})().catch((err) => { console.error(err.message); process.exit(1); });
