function requireAuth(req, res, next) {
  if (!req.session.userId) {
    req.session.returnTo = req.originalUrl;
    return res.redirect('/login');
  }
  next();
}

// Makes the logged-in user (if any) available to every view without repeating a query everywhere.
function attachUser(db) {
  return (req, res, next) => {
    res.locals.currentUser = null;
    if (req.session.userId) {
      const user = db.prepare('SELECT id, email, display_name FROM users WHERE id = ?').get(req.session.userId);
      res.locals.currentUser = user || null;
    }
    next();
  };
}

module.exports = { requireAuth, attachUser };
