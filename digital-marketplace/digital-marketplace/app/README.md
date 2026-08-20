# Digital Marketplace

Accounts, a real SQLite database, listings, and Stripe card checkout with instant delivery.

## What's inside
- **Auth** — signup/login with bcrypt-hashed passwords, cookie sessions
- **Database** — SQLite via `better-sqlite3` (file: `marketplace.db`, created automatically)
- **Listings** — any logged-in user can publish something with a price and delivery content
- **Checkout** — Stripe Checkout Session, accepts all major cards
- **Delivery** — a webhook marks the order paid and the buyer instantly sees the delivery content on the success page and in their dashboard
- **TOS page** — sets rules on what can be listed (see "Before you launch" below)

## 1. Install dependencies
```bash
npm install
```

## 2. Set up Stripe
1. Create a free account at https://dashboard.stripe.com (test mode is fine to start)
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Fill in `STRIPE_SECRET_KEY` and `STRIPE_PUBLISHABLE_KEY` from https://dashboard.stripe.com/apikeys
4. Set `SESSION_SECRET` to any long random string

## 3. Run it
```bash
npm start
```
Visit http://localhost:3000

## 4. Get webhooks working (required for delivery to trigger reliably)
Install the Stripe CLI (https://stripe.com/docs/stripe-cli), then in a second terminal:
```bash
stripe listen --forward-to localhost:3000/webhook
```
It will print a `whsec_...` value — put that in `.env` as `STRIPE_WEBHOOK_SECRET` and restart the server.

Without this, payments still work and the success page will confirm them directly with Stripe as a fallback — but the webhook is what makes delivery reliable and instant in production.

## 5. Test a purchase
Use one of Stripe's test cards while `STRIPE_SECRET_KEY` is a `sk_test_...` key:
- Card number: `4242 4242 4242 4242`
- Any future expiry, any 3-digit CVC, any ZIP

## Before you launch for real money

- **Switch to live keys** (`sk_live_...` / `pk_live_...`) once you're ready — never commit real keys to version control.
- **Serve over HTTPS** and uncomment `secure: true` on the session cookie in `server.js`.
- **Get the Terms of Service reviewed by a lawyer.** The one included is a real starting point, not legal advice — it already restricts listings to things sellers actually have the right to sell, which matters for staying within Stripe's terms of service.
- **Actually enforce the TOS.** Nothing here auto-moderates listing content — you (or a moderator) should spot-check new listings, since Stripe can close accounts that process payments for restricted items even if a user, not you, uploaded them.
- **Back up `marketplace.db` regularly** — it's a single file, easy to copy, easy to lose.
- **Deploy** — this runs as a normal Node app, so it works on Render, Railway, Fly.io, a VPS, etc. Just set the same environment variables there.

## Project structure
```
server.js            — app entrypoint, mounts everything
db.js                 — SQLite connection + schema
middleware/auth.js    — login-required guard, attaches current user to views
routes/auth.js        — register / login / logout
routes/listings.js    — browse, create, view listings
routes/checkout.js    — Stripe Checkout session creation + success page
routes/webhook.js     — Stripe webhook, marks orders paid
routes/dashboard.js   — "my listings / my purchases / my sales"
views/                — EJS templates
public/style.css      — styling
```
