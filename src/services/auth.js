const bcrypt = require("bcrypt");
const crypto = require("crypto");
const db = require("../config/db");

const ROLES = {
  patient: { table: "patients", code: "patient_code", prefix: "PT" },
  doctor: { table: "doctors", code: "doctor_code", prefix: "DR" },
};

const startSession = (req, user) =>
  new Promise((resolve, reject) =>
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = user;
      resolve();
    }),
  );

const register = async (req, res) => {
  const { role, password, staff_code } = req.body;
  const full_name = String(req.body.full_name || "").trim();
  const cfg = Object.hasOwn(ROLES, role) ? ROLES[role] : null;

  if (!cfg || full_name.length < 3 || full_name.length > 100) {
    return res
      .status(400)
      .json({ error: "Enter your full name (3 to 100 characters)." });
  }
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 72
  ) {
    return res
      .status(400)
      .json({ error: "Password must be 8 to 72 characters." });
  }
  if (
    role === "doctor" &&
    (!process.env.DOCTOR_CODE || staff_code !== process.env.DOCTOR_CODE)
  ) {
    return res.status(403).json({ error: "The staff code is not correct." });
  }

  const hash = await bcrypt.hash(password, 12);
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = `${cfg.prefix}-${crypto.randomInt(100000, 1000000)}`;
    const { rows } = await db.query(
      `INSERT INTO ${cfg.table} (${cfg.code}, full_name, password_hash)
       VALUES ($1, $2, $3) ON CONFLICT (${cfg.code}) DO NOTHING RETURNING id`,
      [code, full_name, hash],
    );
    if (rows.length) return res.status(201).json({ code });
  }
  res.status(500).json({ error: "Could not create an ID. Please try again." });
};

const login = async (req, res) => {
  const { role, password } = req.body;
  const identifier = String(req.body.identifier || "").trim();
  const cfg = Object.hasOwn(ROLES, role) ? ROLES[role] : null;
  if (!cfg || !identifier || typeof password !== "string") {
    return res
      .status(400)
      .json({ error: "Enter your ID or name and your password." });
  }

  const { rows } = await db.query(
    `SELECT id, full_name, password_hash, ${cfg.code} AS code FROM ${cfg.table}
     WHERE ${cfg.code} = UPPER($1) OR LOWER(full_name) = LOWER($1) LIMIT 5`,
    [identifier],
  );
  const matches = [];
  for (const row of rows) {
    if (await bcrypt.compare(password, row.password_hash)) matches.push(row);
  }
  if (matches.length > 1) {
    return res
      .status(409)
      .json({ error: "Please log in with your ID instead of your name." });
  }
  if (!matches.length)
    return res
      .status(401)
      .json({ error: "ID, name or password is incorrect." });

  const [user] = matches;
  await startSession(req, {
    id: user.id,
    code: user.code,
    full_name: user.full_name,
    role,
  });
  res.json({ redirect: role === "doctor" ? "/dashboard" : "/patient" });
};

const logout = (req, res, next) =>
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("connect.sid");
    res.json({ ok: true });
  });

module.exports = { register, login, logout };
