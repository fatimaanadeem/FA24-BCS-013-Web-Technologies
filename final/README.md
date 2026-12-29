# Lab Final - Outfitters

N = 13
P = (13 mod 5) + 8 = 11
Q = (13 mod 5) + 3 = 6
T = 13 x 100 = 1300

Name: YOUR NAME
Roll number: FA24-BCS-013

## How to run
Copy `.env.example` to `.env` and set:
- PORT (optional, default 3000)
- MONGO_URI
- SESSION_SECRET

Then:

    npm install
    npm run seed
    npm start

## Routes
- GET / - home page with all products
- GET /products/:id - one product
- GET /cart - cart page with totals
- POST /cart/add/:id - add a product to the cart
- POST /cart/update/:id - change an item's quantity
- POST /cart/remove/:id - remove an item
- POST /cart/clear - empty the cart

## Files changed
- app.js, config.js, seed.js, models/Product.js
- routes/shop.js, routes/cart.js
- middleware/locals.js, middleware/requestLogger.js
- views/index.ejs, product.ejs, cart.ejs, 404.ejs, 500.ejs
- views/partials/header.ejs, footer.ejs
- public/css/styles.css (moved from styles.css)
- package.json, package-lock.json, .gitignore, .env.example, README.md
- Removed: index.html, product.html, styles.css

## AI tools used
Claude
