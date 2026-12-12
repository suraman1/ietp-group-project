const { register, login, logout, stillLogged} = require("../services/auth");
const { checkSchema } = require("express-validator");
const { loginSchema, signupSchema } = require("../validators/authSchema");
const validate = require("../helpers/validate");

const router = require("express").Router();

router.get("/me", stillLogged);
router.post(
  "/api/auth/login", 
  checkSchema(loginSchema), 
  validate, 
  login
);
router.post(
  "/api/auth/register",
  checkSchema(signupSchema),
  validate,
  register,
);
router.post("/api/auth/logout", logout);

module.exports = router;
