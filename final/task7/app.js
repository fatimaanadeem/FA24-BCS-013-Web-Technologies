require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const shopRoutes = require('./routes/shop');
const cartRoutes = require('./routes/cart');
const requestLogger = require('./middleware/requestLogger');
const setLocals = require('./middleware/locals');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(requestLogger);   // first, so every request is timed
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));   // reads form data
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 1000   // one hour
  }
}));
app.use(flash());   // needs the session, so it comes after it
app.use(setLocals);   // needs session and flash; must be before the routes

app.use('/', shopRoutes);
app.use('/cart', cartRoutes);

// Unknown URLs: runs only if no route above answered
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page not found', heading: 'Page not found' });
});

// Error handler (4 parameters), registered last
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('500', { title: 'Error', heading: 'Something went wrong' });
});

// Connect to the database first, then start the server
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB. Check MONGO_URI in .env and that MongoDB is running.');
    console.error(err.message);
    process.exit(1);
  });
