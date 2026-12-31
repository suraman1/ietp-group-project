const { saveReading } = require("./patient");

const FRESH_MS = 30000;
let live = null;

const number = (value) =>
  typeof value === "number" && Number.isFinite(value) ? value : null;
const fresh = () =>
  live && Date.now() - live.at < FRESH_MS ? live.values : null;

const receiveLive = (req, res) => {
  const body = req.body || {};
  live = {
    at: Date.now(),
    values: {
      heart_rate: number(body.heartRate),
      spo2: number(body.spo2),
      temperature: number(body.temperature),
    },
  };
  res.json({ received: true });
};

const start = (req, res) => {
  live = null;
  res.json({ started: true });
};

const getLive = (req, res) => res.json({ values: fresh() });

const save = async (req, res) => {
  const values = fresh();
  if (!values || values.heart_rate === null || values.spo2 === null) {
    return res
      .status(409)
      .json({ error: "No heart rate and SpO2 from the sensors yet" });
  }
  const { patient_id, kick_count, reduced_movement, feelings } = req.body || {};
  const temperature = values.temperature >= 35 ? values.temperature : null;
  const result = await saveReading({
    ...values,
    temperature,
    patient_id,
    kick_count,
    reduced_movement,
    feelings,
    kiosk_staff_id: req.session?.user?.id || null,
  });
  if (result.status === 201) live = null;
  res.status(result.status).json(result.body);
};

module.exports = { receiveLive, start, getLive, save };
