const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'Outfitters' });
});

// Static for now; Task 3 loads the product by req.params.id
router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'White T-Shirt - Outfitters' });
});

module.exports = router;
