const jwt = require('jsonwebtoken');

// Runs AFTER resolveTenant. Rejects tokens that belong to a different tenant.
module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Login required' });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  // The key security check: a token from Acme must never work for Globex
  if (payload.tenant !== req.tenant.slug) {
    return res.status(403).json({ error: 'Tenant mismatch' });
  }

  req.user = payload;
  next();
};
