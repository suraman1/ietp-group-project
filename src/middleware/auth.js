const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.redirect("login.html");
  }
  next();
};
const requireRole = (role) => (req, res, next) => {
  if (req.session.user?.role === role) return next();
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(401).json({ error: "Please log in." });
  }
  res.redirect(`/login.html?role=${role}`);
};
module.exports = { requireAuth, requireRole };
