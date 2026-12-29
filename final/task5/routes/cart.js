const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const { Q, T } = require('../config');
const router = express.Router();

const SHIPPING = 200;

// Cart page
router.get('/', async (req, res) => {
  const cart = req.session.cart || [];

  // One query for all the products in the cart
  const products = await Product.find({ _id: { $in: cart.map(i => i.productId) } });

  const items = cart
    .map(i => {
      const product = products.find(p => String(p._id) === i.productId);
      return product && { product, qty: i.qty, lineTotal: product.price * i.qty };
    })
    .filter(Boolean);   // skips products that no longer exist

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= T ? 0 : SHIPPING;
  const total = subtotal + shipping;
  const remaining = subtotal < T ? T - subtotal : 0;

  res.render('cart', {
    title: 'Your Cart - Outfitters',
    items, subtotal, shipping, total, remaining,
    flash: { success: req.flash('success'), error: req.flash('error') }
  });
});

router.post('/add/:id', async (req, res) => {
  const { id } = req.params;
  const product = mongoose.isValidObjectId(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render('404', { title: 'Product not found', heading: 'Product not found' });
  }

  const back = req.get('Referrer') || '/';
  // Cards send no quantity, so it is 1; the product page sends one
  const qty = Number(req.body?.quantity ?? 1);

  if (product.stock < 1) {
    req.flash('error', `${product.name} is out of stock`);
    return res.redirect(back);
  }

  if (!Number.isInteger(qty) || qty < 1) {
    req.flash('error', 'Enter a quantity of 1 or more');
    return res.redirect(back);
  }

  const cart = req.session.cart || [];
  const item = cart.find(i => i.productId === id);
  const newQty = (item ? item.qty : 0) + qty;
  const limit = Math.min(Q, product.stock);

  if (newQty > limit) {
    req.flash('error', `You can have at most ${limit} of ${product.name} in your cart`);
    return res.redirect(back);
  }

  if (item) {
    item.qty = newQty;
  } else {
    cart.push({ productId: id, qty });
  }

  req.session.cart = cart;
  req.flash('success', `${product.name} added to cart`);
  res.redirect(back);
});

module.exports = router;
