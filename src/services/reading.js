const db = require("../config/db");

const LIMITS = { temperature: 39, heartRate: 125 };

const validate = ({ temperature, heart_rate, kick_count }) => {
  const t = Number(temperature),
    h = Number(heart_rate),
    k = Number(kick_count);
  const missing = [temperature, heart_rate, kick_count].some(
    (v) => v === "" || v == null,
  );
  if (
    missing ||
    !(t >= 30 && t <= 45) ||
    !Number.isInteger(h) ||
    h < 30 ||
    h > 250 ||
    !Number.isInteger(k) ||
    k < 0 ||
    k > 500
  )
    return null;
  return { t: Math.round(t * 10) / 10, h, k };
};

const findAlerts = ({ t, h }) => {
  const alerts = [];
  if (t > LIMITS.temperature)
    alerts.push([
      "TEMPERATURE",
      `Temperature ${t} °C is above ${LIMITS.temperature} °C.`,
    ]);
  if (h > LIMITS.heartRate)
    alerts.push([
      "HEART_RATE",
      `Heart rate ${h} bpm is above ${LIMITS.heartRate} bpm.`,
    ]);
  return alerts;
};

const saveReading = async (patientId, values, source) => {
  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `INSERT INTO readings (patient_id, temperature, heart_rate, kick_count, source)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [patientId, values.t, values.h, values.k, source],
    );
    const alerts = findAlerts(values);
    for (const [type, message] of alerts) {
      await client.query(
        "INSERT INTO alerts (patient_id, reading_id, alert_type, message) VALUES ($1,$2,$3,$4)",
        [patientId, rows[0].id, type, message],
      );
    }
    await client.query("COMMIT");
    return { reading: rows[0], alerts: alerts.map(([, message]) => message) };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { validate, saveReading };
