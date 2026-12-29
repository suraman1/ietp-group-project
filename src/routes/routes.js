const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const auth = require("../services/auth");
const patient = require("../services/patient");
const doctor = require("../services/doctor");
const { requireRole } = require("../middleware/auth");

const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { error: "Too many attempts. Try again in a few minutes." },
});

// Separate limit so kiosk traffic and logins don't use up each other's quota.
const kioskLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  message: { error: "Too many readings. Try again in a few minutes." },
});

router.post("/api/auth/register", authLimit, auth.register);
router.post("/api/auth/login", authLimit, auth.login);
router.post("/api/auth/logout", auth.logout);

router.get("/api/patient/me", requireRole("patient"), patient.me);
router.post(
  "/api/patient/readings",
  requireRole("patient"),
  patient.addReading,
);
router.post("/api/kiosk/readings", kioskLimit, patient.kioskReading);

router.get("/api/doctor/patients", requireRole("doctor"), doctor.listPatients);
router.get(
  "/api/doctor/patients/:id",
  requireRole("doctor"),
  doctor.getPatient,
);
router.post(
  "/api/doctor/patients/:id/notes",
  requireRole("doctor"),
  doctor.addNote,
);
router.get("/api/doctor/alerts", requireRole("doctor"), doctor.listAlerts);
router.patch(
  "/api/doctor/alerts/:id/resolve",
  requireRole("doctor"),
  doctor.resolveAlert,
);

module.exports = router;
