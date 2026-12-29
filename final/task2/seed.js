require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

// Builds an Unsplash image link from a photo id
const img = (id) => `https://images.unsplash.com/photo-${id}?w=800`;

// P = (13 mod 5) + 8 = 11 products
const products = [
  { name: 'White T-Shirt', price: 1999, category: 'Clothing', image: img('1521572163474-6864f9cf17ab'), description: 'A comfortable white T-shirt for everyday wear.' },
  { name: 'Blue Jeans', price: 3499, category: 'Clothing', image: img('1542272604-787c3835535d'), description: 'Classic blue jeans that go with any top.' },
  { name: 'Casual Jacket', price: 5499, category: 'Clothing', image: img('1551028719-00167b16eac5'), description: 'A casual jacket for cool evenings.' },
  { name: 'Casual Outfit', price: 2799, category: 'Clothing', image: img('1544441893-675973e31985'), description: 'A simple, relaxed outfit for daily use.' },
  { name: 'Fashion Wear', price: 4299, category: 'Clothing', image: img('1529139574466-a303027c1d8b'), description: 'Trendy wear for the new season.' },
  { name: 'Sweatshirt', price: 3199, category: 'Clothing', image: img('1523398002811-999ca8dec234'), description: 'A soft sweatshirt for winter days.' },
  { name: 'Sneakers', price: 4499, category: 'Footwear', image: img('1525966222134-fcfa99b8ae77'), description: 'Lightweight sneakers for walking.' },
  { name: 'Wrist Watch', price: 2999, category: 'Accessories', image: img('1523275335684-37898b6baf30'), description: 'A simple watch that matches any outfit.' },
  { name: 'Everyday Sneakers', price: 3999, category: 'Footwear', image: img('1525966222134-fcfa99b8ae77'), description: 'Comfortable shoes for college and travel.' },
  { name: 'Classic Watch', price: 3799, category: 'Accessories', image: img('1523275335684-37898b6baf30'), description: 'A classic watch for formal and casual use.' },
  { name: 'Relaxed Jeans', price: 3299, category: 'Clothing', image: img('1542272604-787c3835535d'), description: 'Loose-fit jeans for all-day comfort.', stock: 0 }
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');

    await Product.deleteMany({});           // remove old products, so no duplicates
    await Product.insertMany(products);
    console.log(`Inserted ${products.length} products`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
