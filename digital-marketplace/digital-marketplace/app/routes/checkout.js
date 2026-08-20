const express = require('express');
const Stripe = require('stripe');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

router.post('/listings/:id/checkout', requireAuth, async (req, res) => {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ? AND active = 1').get(req.params.id);
  if (!listing) return res.status(404).render('404');

  if (listing.seller_id === req.session.userId) {
    return res.redirect(`/listings/${listing.id}`); // can't buy your own listing
  }

  const baseUrl = `${req.protocol}://${req.get('host')}`;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: res.locals.currentUser.email,
    line_items: [{
      price_data: {
        currency: 'usd',
        unit_amount: listing.price_cents,
        product_data: {
          name: listing.title,
          description: listing.description.slice(0, 300),
        },
      },
      quantity: 1,
    }],
    metadata: {
      listing_id: String(listing.id),
      buyer_id: String(req.session.userId),
    },
    success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/listings/${listing.id}`,
  });

  db.prepare(`
    INSERT INTO orders (listing_id, buyer_id, stripe_session_id, status, amount_cents)
    VALUES (?, ?, ?, 'pending', ?)
  `).run(listing.id, req.session.userId, session.id, listing.price_cents);

  res.redirect(303, session.url);
});

router.get('/checkout/success', requireAuth, async (req, res) => {
  const sessionId = req.query.session_id;
  if (!sessionId) return res.redirect('/');

  const order = db.prepare('SELECT * FROM orders WHERE stripe_session_id = ?').get(sessionId);
  if (!order || order.buyer_id !== req.session.userId) return res.status(404).render('404');

  // The webhook is the source of truth for payment status, but if it hasn't
  // landed yet we can confirm directly with Stripe so the buyer isn't stuck waiting.
  if (order.status !== 'paid') {
    const stripeSession = await stripe.checkout.sessions.retrieve(sessionId);
    if (stripeSession.payment_status === 'paid') {
      db.prepare(`UPDATE orders SET status = 'paid' WHERE id = ?`).run(order.id);
      order.status = 'paid';
    }
  }

  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(order.listing_id);
  res.render('checkout-success', { order, listing });
});

module.exports = router;
