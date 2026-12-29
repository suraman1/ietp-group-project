const db = require("../config/db");
const { getHistory } = require("./patient");

const listPatients = async (req, res) => {
  const { rows } = await db.query(
    `SELECT p.id, p.patient_code, p.full_name, r.temperature, r.heart_rate, r.kick_count, r.recorded_at,
            (SELECT COUNT(*)::int FROM alerts a WHERE a.patient_id=p.id AND NOT a.is_resolved) AS open_alerts
     FROM patients p
     LEFT JOIN LATERAL (SELECT * FROM readings WHERE patient_id=p.id ORDER BY recorded_at DESC LIMIT 1) r ON TRUE
     ORDER BY open_alerts DESC, p.created_at DESC`,
  );
  res.json({ doctor: req.session.user.full_name, patients: rows });
};

const getPatient = async (req, res) => {
  const { rows } = await db.query(
    "SELECT id, patient_code, full_name, created_at FROM patients WHERE id=$1",
    [req.params.id],
  );
  if (!rows.length)
    return res.status(404).json({ error: "Patient not found." });
  res.json({ patient: rows[0], ...(await getHistory(rows[0].id)) });
};

const listAlerts = async (req, res) => {
  const { rows } = await db.query(
    `SELECT a.*, p.full_name, p.patient_code, d.full_name AS resolved_by_name FROM alerts a
     JOIN patients p ON p.id=a.patient_id LEFT JOIN doctors d ON d.id=a.resolved_by
     ORDER BY a.is_resolved, a.created_at DESC LIMIT 100`,
  );
  res.json(rows);
};

const resolveAlert = async (req, res) => {
  const { rows } = await db.query(
    `UPDATE alerts SET is_resolved=TRUE, resolved_by=$1, resolved_at=NOW()
     WHERE id=$2 AND NOT is_resolved RETURNING id`,
    [req.session.user.id, req.params.id],
  );
  if (!rows.length)
    return res
      .status(404)
      .json({ error: "Alert not found or already resolved." });
  res.json({ ok: true });
};

const addNote = async (req, res) => {
  const { kind } = req.body;
  const details = String(req.body.details || "").trim();
  if (
    !["approval", "instruction", "prescription"].includes(kind) ||
    !details ||
    details.length > 1000
  ) {
    return res
      .status(400)
      .json({ error: "Choose a type and write up to 1000 characters." });
  }
  const { rows } = await db.query(
    `INSERT INTO doctor_notes (patient_id, doctor_id, kind, details)
     SELECT id, $2, $3, $4 FROM patients WHERE id=$1 RETURNING id`,
    [req.params.id, req.session.user.id, kind, details],
  );
  if (!rows.length)
    return res.status(404).json({ error: "Patient not found." });
  res.status(201).json({ ok: true });
};

module.exports = {
  listPatients,
  getPatient,
  listAlerts,
  resolveAlert,
  addNote,
};
