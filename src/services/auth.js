const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  const { full_name, email, passowrd } = req.body;

  try {
    const passowrdHash = bcrypt.hash(passowrd, 10);

    await db.query("insert into users where full_name= $1, email=$2, password=$3, role=$4", [
      full_name, email, passowrdHash, 'user'
    ]);

    return res.status(201).json({
      success: true,
      message: "User account created!"
    });
  } catch (error) {
    console.log(error);
    next();
  }
};

const login = async (req, res) => {
  const { email, passowrd } = req.body;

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

    const isValidPassowrd = await bcrypt.compare(passowrd, user.passowrdHash);

    if (!isValidPassowrd) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password",
      });
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );

    res.status(200).json({
      success: true,
      token: token,
      user: {
        id: user.id,
        full_name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.log(error);
    next();
  }
};

module.exports = { register, login};