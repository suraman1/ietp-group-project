const auth = require("./authBase");

const loginSchema = auth;

const signupSchema = {
  full_name: {
    in: ["body"],
    notEmpty: {
      errorMessage: "Name is required",
    },
    isLength: {
      options: { max: 50 },
    },
  },
  ...auth,
};

module.exports = { loginSchema, signupSchema };