const { authenticate } = require("../middleware/auth");
const { register, login } = require("../services/auth");

const { rateLimit } = require("express-rate-limit");

const router = require("express").Router();

router.post(
  "/api/auth/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }),
  login,
);
router.post(
  "/api/auth/register", authenticate, 
  register,
);

module.exports = router;
