require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');

const db = require('./db');
const { attachUser } = require('./middleware/auth');

const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const checkoutRoutes = require('./routes/checkout');
const webhookRoutes = require('./routes/webhook');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// Stripe webhook needs the raw, unparsed body to verify its signature —
// it must be mounted BEFORE express.json() touches the request body.
app.use('/webhook', express.raw({ type: 'application/json' }), webhookRoutes);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    // secure: true, // enable once you're serving over HTTPS in production
  },
}));

app.use(attachUser(db));

app.use('/', authRoutes);
app.use('/', listingRoutes);
app.use('/', checkoutRoutes);
app.use('/', dashboardRoutes);

app.get('/terms', (req, res) => res.render('terms'));

app.use((req, res) => res.status(404).render('404'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Marketplace running at http://localhost:${PORT}`);
});
