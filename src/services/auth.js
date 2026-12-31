const db = require("../config/db");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const normalizeId = (value) =>
  String(value || "")
    .trim()
    .toUpperCase();
const codeDigest = (value) =>
  crypto.createHash("sha256").update(String(value)).digest("hex");
const allowedCodes = (role) =>
  String(
    role === "doctor"
      ? process.env.DOCTOR_AUTHORIZATION_CODES || ""
      : process.env.STAFF_AUTHORIZATION_CODES || "",
  )
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

const register = async (req, res) => {
  const role = String(req.body?.role || "").trim();
  const fullName = String(req.body?.full_name || "")
    .trim()
    .slice(0, 100);
  const authorizationCode = String(req.body?.authorization_code || "").trim();
  const password = String(req.body?.password || "");
  const confirmPassword = String(req.body?.confirm_password || "");
  if (!["doctor", "kiosk_staff"].includes(role))
    return res
      .status(400)
      .json({ error: "Choose doctor or kiosk staff account type." });
  if (!fullName || fullName.length < 2)
    return res.status(400).json({ error: "Enter your full name." });
  if (!authorizationCode)
    return res
      .status(400)
      .json({ error: "Hospital authorization code is required." });
  if (password.length < 8)
    return res
      .status(400)
      .json({ error: "Use a password with at least 8 characters." });
  if (password !== confirmPassword)
    return res.status(400).json({ error: "The passwords do not match." });

  const configured = allowedCodes(role);
  const matched = configured.find(
    (candidate) =>
      candidate.length === authorizationCode.length &&
      crypto.timingSafeEqual(
        Buffer.from(candidate),
        Buffer.from(authorizationCode),
      ),
  );
  if (!matched)
    return res
      .status(403)
      .json({ error: "Invalid hospital authorization code." });
  const digest = codeDigest(matched);
  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");
    const used = await client.query(
      "SELECT 1 FROM used_authorization_codes WHERE code_hash=$1 FOR UPDATE",
      [digest],
    );
    if (used.rows.length) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        error: "This hospital authorization code has already been used.",
      });
    }
    const sequence = role === "doctor" ? "doctor_id_seq" : "staff_id_seq";
    const prefix = role === "doctor" ? "DOC-" : "STAFF-";
    const next = await client.query(`SELECT nextval('${sequence}') AS id`);
    const loginId = prefix + String(next.rows[0].id).padStart(6, "0");
    const hash = await bcrypt.hash(password, 12);
    const email = `${loginId.toLowerCase()}@enate.local`;
    await client.query(
      "INSERT INTO users(full_name,email,passwordhash,role,staff_code) VALUES($1,$2,$3,$4,$5)",
      [fullName, email, hash, role, loginId],
    );
    await client.query(
      "INSERT INTO used_authorization_codes(code_hash,used_by_role) VALUES($1,$2)",
      [digest, role],
    );
    await client.query("COMMIT");
    return res.status(201).json({
      login_id: loginId,
      role,
      message:
        "Account created. Please log in using your generated ID and password.",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    if (error.code === "23505")
      return res
        .status(409)
        .json({ error: "This authorization code has already been used." });
    throw error;
  } finally {
    client.release();
  }
};

const login = async (req, res) => {
  const loginId = normalizeId(
    req.body?.login_id ||
      req.body?.staff_id ||
      req.body?.doctor_id ||
      req.body?.patient_code,
  );
  const password = String(req.body?.password || "");
  const confirmPassword = String(req.body?.confirm_password || "");
  if (!loginId) return res.status(400).json({ error: "Enter your ID." });

  if (loginId.startsWith("PT-")) {
    const { rows } = await db.query(
      "SELECT id,patient_code,first_name,last_name,assigned_doctor_id,patient_password_hash,portal_active FROM patients WHERE patient_code=$1",
      [loginId],
    );
    const patient = rows[0];
    if (!patient || !patient.portal_active)
      return res.status(401).json({
        error: "Patient ID was not found or portal access is closed.",
      });
    if (!patient.patient_password_hash) {
      if (!password) return res.json({ setup_required: true, role: "patient" });
      if (password.length < 8)
        return res
          .status(400)
          .json({ error: "Use a password with at least 8 characters." });
      if (password !== confirmPassword)
        return res.status(400).json({ error: "The passwords do not match." });
      const hash = await bcrypt.hash(password, 12);
      const saved = await db.query(
        "UPDATE patients SET patient_password_hash=$1,updated_at=NOW() WHERE id=$2 AND patient_password_hash IS NULL AND portal_active=TRUE RETURNING id",
        [hash, patient.id],
      );
      if (!saved.rows.length)
        return res.status(409).json({
          error:
            "A password was just created for this account. Please log in with it.",
        });
    } else {
      if (
        !password ||
        !(await bcrypt.compare(password, patient.patient_password_hash))
      )
        return res.status(401).json({ error: "ID or password is incorrect." });
    }
    return req.session.regenerate((error) => {
      if (error) return res.status(500).json({ error: "Login failed." });
      req.session.user = {
        id: patient.id,
        patient_id: patient.id,
        patient_code: patient.patient_code,
        full_name: [patient.first_name, patient.last_name]
          .filter(Boolean)
          .join(" "),
        role: "patient",
        assigned_doctor_id: patient.assigned_doctor_id,
      };
      res.json({ role: "patient", full_name: req.session.user.full_name });
    });
  }

  const { rows } = await db.query(
    "SELECT * FROM users WHERE UPPER(staff_code)=$1",
    [loginId],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.passwordhash)))
    return res.status(401).json({ error: "ID or password is incorrect." });
  req.session.regenerate((error) => {
    if (error) return res.status(500).json({ error: "Login failed." });
    req.session.user = {
      id: user.id,
      full_name: user.full_name,
      role: user.role || "doctor",
      staff_code: user.staff_code,
    };
    res.json({ full_name: user.full_name, role: user.role || "doctor" });
  });
};

const logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out" });
  });
};
const stillLogged = (req, res) =>
  res.json({
    id: req.session.user.id,
    full_name: req.session.user.full_name,
    role: req.session.user.role,
  });
module.exports = { register, login, logout, stillLogged };
