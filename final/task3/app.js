require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const shopRoutes = require('./routes/shop');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/', shopRoutes);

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
