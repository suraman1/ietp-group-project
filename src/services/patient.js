const { pool } = require("../config/db");
const THRESHOLDS = require("../config/thresholds");

const isId = (value) => /^[1-9]\d{0,8}$/.test(String(value));

const optionalNumber = (value, min, max, integer = false) => {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  if (
    !Number.isFinite(n) ||
    n < min ||
    n > max ||
    (integer && !Number.isInteger(n))
  )
    return undefined;
  return n;
};

const patientFields = (body) => {
  const text = (value, max) =>
    value ? String(value).trim().slice(0, max) || null : null;
  return {
    full_name: text(body.full_name, 100),
    phone: text(body.phone, 25),
    age: optionalNumber(body.age, 10, 60, true),
    pregnancy_week: optionalNumber(body.pregnancy_week, 1, 45, true),
  };
};

const register = async (req, res) => {
  const body = req.body || {};
  let code = String(body.patient_code || "")
    .trim()
    .toUpperCase()
    .slice(0, 30);
  const { full_name, age, phone, pregnancy_week } = patientFields(body);
  const firstName = String(
    body.first_name || (full_name || "").split(/\s+/)[0] || "",
  ).trim();
  const lastName = String(
    body.last_name || (full_name || "").split(/\s+/).slice(1).join(" ") || "",
  ).trim();
  const emergencyName =
    String(body.emergency_contact_name || "")
      .trim()
      .slice(0, 100) || null;
  const emergencyPhone =
    String(body.emergency_contact_phone || "")
      .trim()
      .slice(0, 25) || null;
  if (!code) {
    const seq = await pool.query("SELECT nextval('patient_code_seq') AS n");
    code = "PT-" + String(seq.rows[0].n).padStart(6, "0");
  }

  if (!code || !full_name) {
    return res
      .status(400)
      .json({ error: "patient_code and full_name are required" });
  }
  if (body.portal_active === true && !phone) {
    return res.status(400).json({
      error:
        "A patient phone number is required before enabling portal account claiming.",
    });
  }
  if (age === undefined || pregnancy_week === undefined) {
    return res
      .status(400)
      .json({ error: "Check the age (10-60) and pregnancy week (1-45)" });
  }

  const created = await pool.query(
    "INSERT INTO patients (patient_code, full_name, first_name, last_name, age, phone, pregnancy_week, emergency_contact_name, emergency_contact_phone, assigned_doctor_id, portal_active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (patient_code) DO NOTHING RETURNING *",
    [
      code,
      full_name,
      firstName,
      lastName,
      age,
      phone,
      pregnancy_week,
      emergencyName,
      emergencyPhone,
      req.session?.user?.id || null,
      body.portal_active === true,
    ],
  );
  if (created.rows.length) return res.status(201).json(created.rows[0]);

  const { rows } = await pool.query(
    "SELECT * FROM patients WHERE patient_code = $1",
    [code],
  );
  if (rows[0].full_name.toLowerCase() !== full_name.toLowerCase()) {
    return res.status(409).json({
      error:
        "This patient ID belongs to a different name. Check the ID and name.",
    });
  }
  res.json(rows[0]);
};

const identifyForKiosk = async (req, res) => {
  const code = String(req.body?.patient_code || "")
    .trim()
    .toUpperCase();
  const first = String(req.body?.first_name || "")
    .trim()
    .toLowerCase();
  if (!code || !first)
    return res
      .status(400)
      .json({ error: "Patient ID and first name are required" });
  const { rows } = await pool.query(
    "SELECT id, patient_code, full_name, first_name, last_name FROM patients WHERE patient_code=$1 AND LOWER(first_name)= $2",
    [code, first],
  );
  if (!rows.length)
    return res
      .status(404)
      .json({ error: "Patient ID or first name did not match" });
  const instructions = await pool.query(
    "SELECT note_type, note, created_at FROM patient_notes WHERE patient_id=$1 AND note_type IN ('kiosk_instruction','urgent_instruction') ORDER BY created_at DESC",
    [rows[0].id],
  );
  res.json({ ...rows[0], instructions: instructions.rows });
};

const getAllPatients = async (req, res) => {
  const { rows } = await pool.query(
    `
    SELECT p.*, CASE WHEN p.pregnancy_week IS NULL THEN NULL ELSE LEAST(45, p.pregnancy_week + FLOOR(EXTRACT(EPOCH FROM (NOW() - p.created_at)) / 604800)::integer) END AS current_pregnancy_week, r.heart_rate, r.spo2, r.kick_count, r.temperature, r.recorded_at AS last_reading_at,
      CASE
        WHEN EXISTS (SELECT 1 FROM alerts a WHERE a.patient_id = p.id AND NOT a.is_resolved AND a.severity = 'URGENT') THEN 'Urgent'
        WHEN EXISTS (SELECT 1 FROM alerts a WHERE a.patient_id = p.id AND NOT a.is_resolved) THEN 'Needs attention'
        WHEN r.recorded_at IS NULL THEN 'No readings'
        ELSE 'Normal'
      END AS status
    FROM patients p
    LEFT JOIN LATERAL (
      SELECT * FROM readings WHERE patient_id = p.id ORDER BY recorded_at DESC, id DESC LIMIT 1
    ) r ON TRUE
    WHERE ($1::integer IS NOT NULL AND p.assigned_doctor_id = $1)
    ORDER BY p.created_at DESC`,
    [req.session?.user?.role === "doctor" ? req.session.user.id : null],
  );
  res.json(rows);
};

const getAPatient = async (req, res) => {
  if (!isId(req.params.id))
    return res.status(404).json({ error: "Patient not found" });
  const { rows } = await pool.query(
    "SELECT * FROM patients WHERE id = $1 AND assigned_doctor_id = $2",
    [req.params.id, req.session.user.id],
  );
  if (!rows.length) return res.status(404).json({ error: "Patient not found" });
  res.json(rows[0]);
};

const updatePatient = async (req, res) => {
  if (!isId(req.params.id))
    return res.status(404).json({ error: "Patient not found" });
  const { full_name, age, phone, pregnancy_week } = patientFields(
    req.body || {},
  );
  if (age === undefined || pregnancy_week === undefined) {
    return res.status(400).json({ error: "Check the age and pregnancy week" });
  }
  const { rows } = await pool.query(
    "UPDATE patients SET full_name = COALESCE($1, full_name), age = COALESCE($2, age), phone = COALESCE($3, phone), pregnancy_week = COALESCE($4, pregnancy_week), portal_active = COALESCE($5, portal_active), portal_closed_at = CASE WHEN $5=FALSE THEN NOW() WHEN $5=TRUE THEN NULL ELSE portal_closed_at END, updated_at = NOW() WHERE id = $6 AND assigned_doctor_id = $7 RETURNING *",
    [
      full_name,
      age,
      phone,
      pregnancy_week,
      typeof req.body?.portal_active === "boolean"
        ? req.body.portal_active
        : null,
      req.params.id,
      req.session.user.id,
    ],
  );
  if (!rows.length) return res.status(404).json({ error: "Patient not found" });
  res.json(rows[0]);
};

const findAlerts = ({
  heartRate,
  spo2,
  temperature,
  reducedMovement,
  feelings,
}) => {
  const alerts = [];
  const add = (type, severity, message) =>
    alerts.push({ type, severity, message });
  const hr = THRESHOLDS.heartRate;

  if (heartRate < hr.urgentLow || heartRate > hr.urgentHigh) {
    add(
      "HEART_RATE",
      "URGENT",
      `Heart rate ${heartRate} bpm is far outside the limit.`,
    );
  } else if (heartRate < hr.reviewLow || heartRate >= hr.reviewHigh) {
    add(
      "HEART_RATE",
      "REVIEW",
      `Heart rate ${heartRate} bpm is outside the review range.`,
    );
  }
  if (spo2 < THRESHOLDS.spo2.urgentLow) {
    add("SPO2", "URGENT", `SpO2 ${spo2}% is below the limit.`);
  }
  if (temperature !== null && temperature >= THRESHOLDS.temperature.urgent) {
    add(
      "TEMPERATURE",
      "URGENT",
      `Temperature ${temperature} °C indicates fever.`,
    );
  } else if (
    temperature !== null &&
    temperature >= THRESHOLDS.temperature.review
  ) {
    add("TEMPERATURE", "REVIEW", `Temperature ${temperature} °C is raised.`);
  }
  if (reducedMovement) {
    add(
      "FETAL_MOVEMENT",
      "URGENT",
      "Mother reports the baby is moving less than usual.",
    );
  }
  if (feelings) {
    add("FEELINGS", "REVIEW", "Mother wrote how she feels. Please read it.");
  }
  return alerts;
};

const saveReading = async (input) => {
  const patientId = input.patient_id;
  const submissionKey = input.submission_key || null;
  const heartRate = optionalNumber(input.heart_rate, 20, 250);
  const spo2 = optionalNumber(input.spo2, 50, 100);
  const kicks = optionalNumber(input.kick_count, 0, 500, true);
  const temperature = optionalNumber(input.temperature, 25, 45);

  const feelings =
    String(input.feelings || "")
      .trim()
      .slice(0, 1000) || null;

  if (!isId(patientId) || heartRate == null || spo2 == null) {
    return {
      status: 400,
      body: { error: "patient_id, heart_rate and spo2 are required" },
    };
  }
  if (kicks === undefined || temperature === undefined) {
    return {
      status: 400,
      body: { error: "Invalid baby movement count or temperature" },
    };
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const patient = await client.query(
      "SELECT id FROM patients WHERE id = $1",
      [patientId],
    );
    if (!patient.rows.length) {
      await client.query("ROLLBACK");
      return { status: 404, body: { error: "Patient not found" } };
    }

    const { rows } = await client.query(
      "INSERT INTO readings (patient_id, heart_rate, spo2, kick_count, temperature, feelings, kiosk_staff_id, submission_key) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (submission_key) WHERE submission_key IS NOT NULL DO NOTHING RETURNING *",
      [
        patientId,
        heartRate,
        spo2,
        kicks,
        temperature,
        feelings,
        input.kiosk_staff_id || null,
        submissionKey,
      ],
    );
    if (!rows.length && submissionKey) {
      const existing = await client.query(
        "SELECT * FROM readings WHERE submission_key=$1",
        [submissionKey],
      );
      if (
        !existing.rows.length ||
        Number(existing.rows[0].patient_id) !== Number(patientId)
      ) {
        await client.query("ROLLBACK");
        return {
          status: 409,
          body: {
            error: "This save request ID was already used for another patient.",
          },
        };
      }
      const existingAlerts = await client.query(
        "SELECT alert_type AS type, severity, message FROM alerts WHERE reading_id=$1",
        [existing.rows[0].id],
      );
      await client.query("COMMIT");
      return {
        status: 200,
        body: {
          reading: existing.rows[0],
          alerts: existingAlerts.rows,
          duplicate: true,
        },
      };
    }
    const alerts = findAlerts({
      heartRate,
      spo2,
      temperature,
      reducedMovement: input.reduced_movement === true,
      feelings,
    });

    for (const alert of alerts) {
      await client.query(
        "INSERT INTO alerts (patient_id, reading_id, alert_type, message, severity) VALUES ($1, $2, $3, $4, $5)",
        [patientId, rows[0].id, alert.type, alert.message, alert.severity],
      );
    }
    await client.query("COMMIT");
    return { status: 201, body: { reading: rows[0], alerts } };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const submitReading = async (req, res) => {
  const result = await saveReading({
    ...(req.body || {}),
    kiosk_staff_id:
      req.session?.user?.role === "kiosk_staff" ? req.session.user.id : null,
  });
  res.status(result.status).json(result.body);
};

const getAllReadings = async (req, res) => {
  if (!isId(req.params.id))
    return res.status(404).json({ error: "Patient not found" });
  const { rows } = await pool.query(
    "SELECT r.* FROM readings r JOIN patients p ON p.id=r.patient_id WHERE r.patient_id=$1 AND p.assigned_doctor_id=$2 ORDER BY r.recorded_at DESC,r.id DESC LIMIT 100",
    [req.params.id, req.session.user.id],
  );
  res.json(rows);
};

const getAllAlerts = async (req, res) => {
  const { rows } = await pool.query(
    "SELECT a.*, p.full_name, p.patient_code FROM alerts a JOIN patients p ON p.id=a.patient_id WHERE a.is_resolved=FALSE AND p.assigned_doctor_id=$1 ORDER BY (a.severity = 'URGENT') DESC,a.created_at DESC",
    [req.session.user.id],
  );
  res.json(rows);
};

const resolveAlert = async (req, res) => {
  if (!isId(req.params.id))
    return res.status(404).json({ error: "Alert not found" });
  const { rows } = await pool.query(
    "UPDATE alerts a SET is_resolved=TRUE FROM patients p WHERE a.id=$1 AND a.patient_id=p.id AND p.assigned_doctor_id=$2 RETURNING a.*",
    [req.params.id, req.session.user.id],
  );
  if (!rows.length) return res.status(404).json({ error: "Alert not found" });
  res.json(rows[0]);
};

const addNote = async (req, res) => {
  if (!isId(req.params.id))
    return res.status(404).json({ error: "Patient not found" });
  const note = String(req.body?.note || "")
    .trim()
    .slice(0, 3000);
  const noteType = [
    "recommendation",
    "prescription",
    "kiosk_instruction",
    "urgent_instruction",
  ].includes(req.body?.note_type)
    ? req.body.note_type
    : "recommendation";
  if (!note) return res.status(400).json({ error: "A note is required" });
  const owned = await pool.query(
    "SELECT id FROM patients WHERE id=$1 AND assigned_doctor_id=$2",
    [req.params.id, req.session.user.id],
  );
  if (!owned.rows.length)
    return res.status(404).json({ error: "Patient not found" });
  const { rows } = await pool.query(
    "INSERT INTO patient_notes (patient_id, doctor_id, note_type, note, visible_to_patient) VALUES ($1,$2,$3,$4,$5) RETURNING *",
    [
      req.params.id,
      req.session.user.id,
      noteType,
      note,
      req.body?.visible_to_patient !== false,
    ],
  );
  res.status(201).json(rows[0]);
};

const getNotes = async (req, res) => {
  if (!isId(req.params.id))
    return res.status(404).json({ error: "Patient not found" });
  const { rows } = await pool.query(
    "SELECT n.*, u.full_name AS doctor_name FROM patient_notes n JOIN users u ON u.id=n.doctor_id JOIN patients p ON p.id=n.patient_id WHERE n.patient_id=$1 AND p.assigned_doctor_id=$2 ORDER BY n.created_at DESC",
    [req.params.id, req.session.user.id],
  );
  res.json(rows);
};

const patientPortalMe = async (req, res) => {
  const id = req.session.user.patient_id;
  const { rows } = await pool.query(
    "SELECT p.patient_code,p.first_name,p.last_name,p.age,p.phone,CASE WHEN p.pregnancy_week IS NULL THEN NULL ELSE LEAST(45,p.pregnancy_week + FLOOR(EXTRACT(EPOCH FROM (NOW()-p.created_at))/604800)::integer) END AS pregnancy_week,p.created_at,p.next_clinic_visit,u.full_name AS doctor_name FROM patients p LEFT JOIN users u ON u.id=p.assigned_doctor_id WHERE p.id=$1 AND p.portal_active=TRUE",
    [id],
  );
  if (!rows.length)
    return res.status(404).json({ error: "Patient account is not active" });
  const notes = await pool.query(
    "SELECT n.id,n.note_type,n.note,n.created_at,u.full_name AS doctor_name FROM patient_notes n JOIN users u ON u.id=n.doctor_id WHERE n.patient_id=$1 AND n.visible_to_patient=TRUE ORDER BY n.created_at DESC",
    [id],
  );
  const readings = await pool.query(
    "SELECT heart_rate,spo2,kick_count,temperature,feelings,recorded_at FROM readings WHERE patient_id=$1 ORDER BY recorded_at DESC LIMIT 30",
    [id],
  );
  res.json({ patient: rows[0], notes: notes.rows, readings: readings.rows });
};
const closePatientPortal = async (req, res) => {
  await pool.query(
    "UPDATE patients SET portal_active=FALSE,portal_closed_at=NOW(),updated_at=NOW() WHERE id=$1",
    [req.session.user.patient_id],
  );
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({
      message:
        "Patient portal access closed. Your clinical records remain with your care team.",
    });
  });
};

module.exports = {
  identifyForKiosk,
  patientPortalMe,
  closePatientPortal,
  addNote,
  getNotes,
  register,
  updatePatient,
  submitReading,
  saveReading,
  resolveAlert,
  getAllPatients,
  getAPatient,
  getAllReadings,
  getAllAlerts,
};
