require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Product, User, Order } = require('./models');
const { logger, auth } = require('./middleware');

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Create a .env file.');

const app = express();
app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const fail = (res, status, error) => res.status(status).json({ error });
const text = (value) => (typeof value === 'string' ? value.trim() : '');
const emailRegex = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const session = (user) => ({
  token: jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '2h' }),
  user: { name: user.name, email: user.email }
});

app.get('/api/products', async (req, res) => {
  res.json(await Product.find({}, '-_id -__v').sort('id'));
});

app.get('/api/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return fail(res, 400, 'Invalid product id.');
  const product = await Product.findOne({ id }, '-_id -__v');
  if (!product) return fail(res, 404, 'Product not found.');
  res.json(product);
});

app.post('/api/auth/register', async (req, res) => {
  const body = req.body || {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (name.length < 3) return fail(res, 400, 'Name must be at least 3 characters.');
  if (!emailRegex.test(email)) return fail(res, 400, 'Enter a valid email.');
  if (password.length < 8 || Buffer.byteLength(password) > 72)
    return fail(res, 400, 'Password must be 8 to 72 characters.');
  if (await User.exists({ email })) return fail(res, 409, 'Email is already registered.');
  const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

app.post('/api/auth/login', async (req, res) => {
  const email = text(req.body?.email).toLowerCase();
  const password = req.body?.password;
  if (!email || typeof password !== 'string' || !password)
    return fail(res, 400, 'Email and password are required.');
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return fail(res, 401, 'Wrong email or password.');
  res.json(session(user));
});

app.post('/api/orders', auth, async (req, res) => {
  const { items, shipping } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return fail(res, 400, 'Your cart is empty.');
  const s = {
    name: text(shipping?.name), email: text(shipping?.email),
    phone: text(shipping?.phone), address: text(shipping?.address)
  };
  if (s.name.length < 3 || !emailRegex.test(s.email) ||
      !/^(\+92|0)3\d{9}$/.test(s.phone) || s.address.length < 10)
    return fail(res, 400, 'Invalid checkout details.');
  if (!items.every((i) => Number.isInteger(i?.id) && Number.isInteger(i.quantity) &&
      i.quantity >= 1 && i.quantity <= 10))
    return fail(res, 400, 'Invalid cart item or quantity.');

  // Prices come from the database, never from the browser
  const products = await Product.find({ id: { $in: items.map((i) => i.id) } });
  const lines = [];
  for (const { id, quantity } of items) {
    const p = products.find((product) => product.id === id);
    if (!p) return fail(res, 404, `Product ${id} not found.`);
    lines.push({ productId: id, name: p.name, price: p.price, quantity });
  }
  const total = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  const order = await Order.create({ user: req.userId, items: lines, total, shipping: s });
  res.status(201).json({ orderId: order.id, total });
});

app.use('/api', (req, res) => fail(res, 404, 'Route not found.'));

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Invalid JSON.');
  if (err.code === 11000) return fail(res, 409, 'Email is already registered.');
  console.error(err);
  fail(res, 500, 'Server error.');
});

const PORT = process.env.PORT || 3000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`)))
  .catch((err) => { console.error('Database connection failed:', err.message); process.exit(1); });
