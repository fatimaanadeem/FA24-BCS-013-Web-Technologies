const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

const products = [
  { id: 1, name: 'Slim Fit Jeans', category: 'Jeans', price: 4990 },
  { id: 2, name: 'Basic Crew Neck T-Shirt', category: 'T-Shirts', price: 1490 },
  { id: 3, name: 'Oxford Casual Shirt', category: 'Shirts', price: 3490 },
  { id: 4, name: 'Pullover Hoodie', category: 'Hoodies', price: 4490 },
  { id: 5, name: 'Bomber Jacket', category: 'Jackets', price: 6990 },
  { id: 6, name: 'Cargo Trousers', category: 'Trousers', price: 4290 }
];

app.get('/api/products', (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
