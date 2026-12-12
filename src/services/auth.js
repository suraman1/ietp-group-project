const db = require("../config/db");
const bcrypt = require("bcrypt");

const register = async (req, res, next) => {
  const { full_name, email, password } = req.body;

  try {
    const { rows } = await db.query("select * from users where email=$1", [
      email,
    ]);

    if (rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User already exits",
      });
    }
    const passwordHash = await bcrypt.hash(password, 10);

    await db.query(
      "insert into users(full_name, email, passwordHash, role) values($1, $2, $3, $4)",
      [full_name, email, passwordHash, "user"],
    );

    return res.status(201).json({
      success: true,
      message: "User account created!",
    });
  } catch (error) {
    return res.status(500).json({
      success: true,
      message: "Registration failed!",
    });
  }
};

const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const { rows } = await db.query("select * from users where email=$1", [
      email,
    ]);

    const user = rows[0];

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found!",
      });
    }

    const isValidPassowrd = await bcrypt.compare(password, user.passwordhash);

    if (!isValidPassowrd) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password",
      });
    }

    req.session.user = user;

    return res.status(200).json({
      success: true,
      full_name: user.full_name,
      message: "Login succesful",
    });
  } catch (error) {
    return res.status(400).json({
      success: true,
      message: "Login failed!",
    });
  }
};

const logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Logout failed",
      });
    }
    res.clearCookie("connect.sid");
    res.status(200).json({
      success: true,
      message: "Logged out",
    });
  });
};

const stillLogged = (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({
      success: false,
      message: "Please log in",
    });
  }
  
  res.status(200).json({
    success: true,
    message: "User already logged in",
    full_name: req.session.user.full_name,
  });
};
module.exports = { register, login, logout, stillLogged };
