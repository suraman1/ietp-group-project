const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token)
    return res.status(400).json({
      success: false,
      message: "No token provided",
    });

  try {
    const payload = jwt.verify(process, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired token.",
    });
  }
};

const roleCheck = (req, res, next, ...roles) => {
    if (!req.user)  return res.status(401).json({
      success: false,
      message: "Unauthenticated",
    });
    if (!roles.includes(req.user.role))  return res.status(403).json({
      success: false,
      message: "Forbidden: unauthorized",
    });
};

module.exports = { authenticate, roleCheck };