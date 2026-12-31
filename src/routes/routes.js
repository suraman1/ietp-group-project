const { rateLimit } = require("express-rate-limit");
const router = require("express").Router();
const patients = require("../services/patient");
const kiosk = require("../services/kiosk");
const auth = require("../services/auth");
const {
  requireAuth,
  requireDoctor,
  requirePatient,
  requireKioskStaff,
  requireDevice,
  requireDeviceOrStaff,
} = require("../middleware/auth");

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });
const deviceLimiter = rateLimit({ windowMs: 60 * 1000, limit: 60 });

router.post("/register", loginLimiter, auth.register);
router.post("/login", loginLimiter, auth.login);
router.get("/patient/me", requirePatient, patients.patientPortalMe);
router.delete("/patient/account", requirePatient, patients.closePatientPortal);
router.post("/logout", auth.logout);
router.get("/me", requireAuth, auth.stillLogged);

router.post("/device/live", deviceLimiter, requireDevice, kiosk.receiveLive);
router.post("/kiosk/identify", requireKioskStaff, patients.identifyForKiosk);
router.post("/kiosk/start", requireKioskStaff, kiosk.start);
router.get("/kiosk/live", requireKioskStaff, kiosk.getLive);
router.post("/kiosk/save", requireKioskStaff, kiosk.save);

router.post("/patients", requireDoctor, patients.register);
router.post("/readings", requireDeviceOrStaff, patients.submitReading);
router.get("/patients", requireDoctor, patients.getAllPatients);
router.get("/patients/:id", requireDoctor, patients.getAPatient);
router.put("/patients/:id", requireDoctor, patients.updatePatient);
router.get("/patients/:id/readings", requireDoctor, patients.getAllReadings);
router.post("/patients/:id/notes", requireDoctor, patients.addNote);
router.get("/patients/:id/notes", requireDoctor, patients.getNotes);
router.get("/alerts", requireDoctor, patients.getAllAlerts);
router.patch("/alerts/:id/resolve", requireDoctor, patients.resolveAlert);

module.exports = router;
