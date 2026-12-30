# Scatch

E-commerce store built with Node.js, Express, MongoDB and EJS: accounts, cart, wishlist, orders, reviews and an owner dashboard. Orders are placed without online payment.

## Run it
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in. Without Cloudinary keys, images are saved in `uploads/`.
3. `npm run create-owner -- "Your Name" you@example.com a-strong-password`
4. `npm start`, then open http://localhost:3000 (owner login at `/owner/login`).
