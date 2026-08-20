const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const listings = db.prepare(`
    SELECT listings.*, users.display_name AS seller_name
    FROM listings JOIN users ON users.id = listings.seller_id
    WHERE listings.active = 1
    ORDER BY listings.created_at DESC
  `).all();
  res.render('home', { listings });
});

router.get('/listings/new', requireAuth, (req, res) => {
  res.render('new-listing', { error: null });
});

router.post('/listings', requireAuth, (req, res) => {
  const { title, description, price, delivery_content } = req.body;

  if (!title || !description || !price || !delivery_content) {
    return res.render('new-listing', { error: 'All fields are required.' });
  }
  const priceCents = Math.round(parseFloat(price) * 100);
  if (!Number.isFinite(priceCents) || priceCents < 50) {
    return res.render('new-listing', { error: 'Price must be at least $0.50 (Stripe\u2019s minimum).' });
  }

  db.prepare(`
    INSERT INTO listings (seller_id, title, description, price_cents, delivery_content)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.session.userId, title.trim(), description.trim(), priceCents, delivery_content.trim());

  res.redirect('/dashboard');
});

router.get('/listings/:id', (req, res) => {
  const listing = db.prepare(`
    SELECT listings.*, users.display_name AS seller_name
    FROM listings JOIN users ON users.id = listings.seller_id
    WHERE listings.id = ? AND listings.active = 1
  `).get(req.params.id);

  if (!listing) return res.status(404).render('404');

  let alreadyOwned = false;
  if (req.session.userId) {
    const order = db.prepare(`
      SELECT id FROM orders WHERE listing_id = ? AND buyer_id = ? AND status = 'paid'
    `).get(listing.id, req.session.userId);
    alreadyOwned = !!order;
  }

  res.render('listing', { listing, alreadyOwned });
});

router.post('/listings/:id/delete', requireAuth, (req, res) => {
  db.prepare('UPDATE listings SET active = 0 WHERE id = ? AND seller_id = ?')
    .run(req.params.id, req.session.userId);
  res.redirect('/dashboard');
});

module.exports = router;
