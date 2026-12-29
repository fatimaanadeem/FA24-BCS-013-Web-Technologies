# Lab Final - Outfitters

N = 13
P = (13 mod 5) + 8 = 11
Q = (13 mod 5) + 3 = 6
T = 13 x 100 = 1300

Name: YOUR NAME
Roll number: YOUR FULL REGISTRATION NUMBER (ends in 013)

## How to run
Copy `.env.example` to `.env` and fill in the values.

    npm install
    npm run seed
    npm start

## Routes
- GET / - home page
- GET /products/:id - product page

## Files changed
- app.js, routes/shop.js (new)
- views/index.ejs, views/product.ejs (converted from index.html, product.html)
- views/partials/header.ejs, views/partials/footer.ejs (new)
- public/css/styles.css (moved from styles.css)
- package.json, .gitignore, .env.example, README.md (new)

## AI tools used
Claude
