const register = async (req, res) => {
  try {
    const {
      patient_code,
      full_name,
      age,
      phone,
      pregnancy_week
    } = req.body;

    if (!patient_code || !full_name) {
      return res.status(400).json({
        error: "patient_code and full_name are required"
      });
    }

    const result = await pool.query(
      "INSERT INTO patients (patient_code, full_name, age, phone, pregnancy_week) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (patient_code) DO NOTHING RETURNING *",
      [patient_code, full_name, age, phone, pregnancy_week]
    );

    if (result.rows.length) {
      return res.status(201).json(result.rows[0]);
    }

    // Existing patient: return their existing record.
    const existing = await pool.query(
      "SELECT * FROM patients WHERE patient_code = $1",
      [patient_code]
    );

    res.json(existing.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}


const getAllPatients =  async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT p.*,r.heart_rate, r.spo2,  r.kick_count, r.recorded_at AS last_reading_at FROM patients p LEFT JOIN LATERAL ( SELECT * FROM readings WHERE patient_id = p.id ORDER BY recorded_at DESC LIMIT 1 ) r ON TRUE ORDER BY p.created_at DESC "
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const getAPatient = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM patients WHERE id = $1",
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Patient not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const updatePatient = async (req, res) => {
  try {
    const {
      full_name,
      age,
      phone,
      pregnancy_week
    } = req.body;

    const result = await pool.query(
      "UPDATE patients SET full_name = COALESCE($1, full_name), age = COALESCE($2, age), phone = COALESCE($3, phone), pregnancy_week = COALESCE($4, pregnancy_week), updated_at = NOW() WHERE id = $5 RETURNING *",
      [full_name, age, phone, pregnancy_week, req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Patient not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const submitReading = async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      patient_id,
      heart_rate,
      spo2,
      kick_count
    } = req.body;

    if (
      !patient_id ||
      heart_rate == null ||
      spo2 == null ||
      kick_count == null
    ) {
      return res.status(400).json({
        error: "patient_id, heart_rate, spo2 and kick_count are required"
      });
    }

    if (
      !Number.isFinite(Number(heart_rate)) ||
      !Number.isFinite(Number(spo2)) ||
      !Number.isInteger(Number(kick_count)) ||
      Number(kick_count) < 0
    ) {
      return res.status(400).json({
        error: "Invalid reading values"
      });
    }

    await client.query("BEGIN");

    const patient = await client.query(
      "SELECT id FROM patients WHERE id = $1",
      [patient_id]
    );

    if (!patient.rows.length) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Patient not found" });
    }

const readingResult = await client.query(
      "INSERT INTO readings (patient_id, heart_rate, spo2, kick_count) VALUES ($1, $2, $3, $4) RETURNING *",
      [patient_id, heart_rate, spo2, kick_count]
    );

    const reading = readingResult.rows[0];
    const alerts = [];

    if (Number(heart_rate) < THRESHOLDS.heartRateMin ||
        Number(heart_rate) > THRESHOLDS.heartRateMax) {
      alerts.push({
        type: "HEART_RATE",
        severity: "REVIEW",
        message: "Heart rate is outside the configured review range."
      });
    }

    if (Number(spo2) < THRESHOLDS.spo2Min) {
      alerts.push({
        type: "SPO2",
        severity: "REVIEW",
        message: "SpO2 is below the configured review threshold."
      });
    }

    for (const alert of alerts) {
      await client.query(
        "INSERT INTO alerts (patient_id, reading_id, alert_type, message, severity) VALUES ($1, $2, $3, $4, $5)",
        [
          patient_id,
          reading.id,
          alert.type,
          alert.message,
          alert.severity
        ]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      reading,
      alerts
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
}

const getAllReadings = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM readings WHERE patient_id = $1 ORDER BY recorded_at DESC",
      [req.params.id]
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const getAllalerts = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT a.*, p.full_name, p.patient_code FROM alerts a JOIN patients p ON p.id = a.patient_id WHERE a.is_resolved = FALSE ORDER BY a.created_at DESC"
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

const resolveAlert =  async (req, res) => {
  try {
    const result = await pool.query(
      "UPDATE alerts SET is_resolved = TRUE WHERE id = $1 RETURNING *",
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: "Alert not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

module.exports = {register, updatePatient, submitReading, resolveAlert, getAllPatients, getAPatient, getAllReadings, getAllalerts}