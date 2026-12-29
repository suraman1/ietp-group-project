const db = require("../config/db");
const { validate, saveReading } = require("./reading");

const BAD =
  "Enter a temperature (30-45), heart rate (30-250) and kick count (0 or more).";

const getHistory = async (patientId) => {
  const [readings, alerts, notes] = await Promise.all([
    db.query(
      "SELECT * FROM readings WHERE patient_id=$1 ORDER BY recorded_at DESC LIMIT 100",
      [patientId],
    ),
    db.query(
      `SELECT a.*, d.full_name AS resolved_by_name FROM alerts a
       LEFT JOIN doctors d ON d.id=a.resolved_by
       WHERE a.patient_id=$1 ORDER BY a.created_at DESC LIMIT 100`,
      [patientId],
    ),
    db.query(
      `SELECT n.*, d.full_name AS doctor_name FROM doctor_notes n
       JOIN doctors d ON d.id=n.doctor_id
       WHERE n.patient_id=$1 ORDER BY n.created_at DESC LIMIT 100`,
      [patientId],
    ),
  ]);
  return { readings: readings.rows, alerts: alerts.rows, notes: notes.rows };
};

const me = async (req, res) => {
  const { id, code, full_name } = req.session.user;
  res.json({ account: { code, full_name }, ...(await getHistory(id)) });
};

const addReading = async (req, res) => {
  const values = validate(req.body);
  if (!values) return res.status(400).json({ error: BAD });
  res
    .status(201)
    .json(await saveReading(req.session.user.id, values, "patient"));
};

const kioskReading = async (req, res) => {
  const key = process.env.KIOSK_API_KEY;
  if (!key || req.get("x-kiosk-key") !== key)
    return res.status(401).json({ error: "Invalid kiosk key." });
  const values = validate(req.body);
  if (!values) return res.status(400).json({ error: BAD });
  const { rows } = await db.query(
    "SELECT id FROM patients WHERE patient_code=UPPER($1)",
    [String(req.body.patient_code || "")],
  );
  if (!rows.length)
    return res.status(404).json({ error: "Patient not found." });
  res.status(201).json(await saveReading(rows[0].id, values, "kiosk"));
};

module.exports = { me, addReading, kioskReading, getHistory };
