# Digital Marketplace

Two parts, in two folders:

```
digital-marketplace/
├── landing/     ← the public sales/marketing page (static HTML)
└── app/         ← the actual marketplace (accounts, listings, card checkout)
```

## `/landing`
A static homepage that pitches the marketplace — hero section, how-it-works,
and an FAQ, with buttons linking into the real app. It's plain HTML/CSS, no
build step, so you can host it anywhere (including GitHub Pages) or just open
`landing/index.html` directly.

If you deploy the app somewhere other than a local `../app/` path, update the
links in `landing/index.html` (search for `../app/`) to point at your real
app URL.

## `/app`
The actual working site: signup/login, a database, listings, and Stripe card
checkout with instant delivery. Full setup instructions are in
[`app/README.md`](app/README.md) — short version:

```bash
cd app
npm install
cp .env.example .env   # then fill in your Stripe keys
npm start
```

## Putting this on GitHub
Just push this whole `digital-marketplace` folder as your repo root — the
structure above is already how it should sit. A couple of things worth doing
before your first real commit:

- Add a `.gitignore` inside `app/` (or at the repo root) containing:
  ```
  node_modules/
  .env
  *.db
  *.db-journal
  *.db-wal
  *.db-shm
  ```
  so you never accidentally commit your Stripe secret key or your live
  database file.
- The app's database (`app/marketplace.db`) is created automatically the
  first time you run it — don't create it manually and don't commit it.
