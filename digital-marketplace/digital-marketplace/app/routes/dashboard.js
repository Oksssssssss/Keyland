const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/dashboard', requireAuth, (req, res) => {
  const myListings = db.prepare(`
    SELECT * FROM listings WHERE seller_id = ? AND active = 1 ORDER BY created_at DESC
  `).all(req.session.userId);

  const myPurchases = db.prepare(`
    SELECT orders.*, listings.title, listings.delivery_content, listings.description
    FROM orders JOIN listings ON listings.id = orders.listing_id
    WHERE orders.buyer_id = ? AND orders.status = 'paid'
    ORDER BY orders.created_at DESC
  `).all(req.session.userId);

  const mySales = db.prepare(`
    SELECT orders.*, listings.title, users.display_name AS buyer_name
    FROM orders
    JOIN listings ON listings.id = orders.listing_id
    JOIN users ON users.id = orders.buyer_id
    WHERE listings.seller_id = ? AND orders.status = 'paid'
    ORDER BY orders.created_at DESC
  `).all(req.session.userId);

  res.render('dashboard', { myListings, myPurchases, mySales });
});

module.exports = router;
