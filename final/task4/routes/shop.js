const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const router = express.Router();

// Flash messages are removed from the session once they are read
const getFlash = (req) => ({ success: req.flash('success'), error: req.flash('error') });

// Home page: all products from the database
router.get('/', async (req, res) => {
  const products = await Product.find();
  res.render('index', { title: 'Outfitters', products, flash: getFlash(req) });
});

// Product page: one product by its id
router.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  // findById is only called when the id has a valid format
  const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render('404', { title: 'Product not found', heading: 'Product not found' });
  }

  res.render('product', { title: `${product.name} - Outfitters`, product, flash: getFlash(req) });
});

module.exports = router;
