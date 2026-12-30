# Outfitters - Assignment 4 (Node.js, Express, MongoDB)

## Setup
1. Copy `index.html`, `product.html`, `cart.html`, `styles.css` into `public/` (unchanged).
2. Put `products.json` next to `seed.js` (only used to fill the database).
3. Copy `.env.example` to `.env` and set a long `JWT_SECRET`.
4. Start MongoDB, then run: `npm install`, `npm run seed`, `npm start`.
5. Open http://localhost:3000 (not Live Server).

## API
| Method | Route | Status codes |
|---|---|---|
| GET | /api/products | 200 |
| GET | /api/products/:id | 200, 400, 404 |
| POST | /api/auth/register | 201, 400, 409 |
| POST | /api/auth/login | 200, 400, 401 |
| POST | /api/orders (token required) | 201, 400, 401, 404 |
