const { rateLimit } = require("express-rate-limit");
const router = require("express").Router();
const { register,  getAllPatients, getAPatient, updatePatient, submitReading, getAllReadings, getAllalerts, getAllPatents, resolveAlert} = require("../services/patient");


const rateLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

router.post("/patients", register);

router.get("/patients", getAllPatients);

router.get("/patients/:id", getAPatient);

router.put("/patients/:id", updatePatient);

router.post("/readings", submitReading);

router.get("/patients/:id/readings", getAllReadings);

router.get("/alerts", getAllalerts);

router.patch("/alerts/:id/resolve", resolveAlert);


module.exports = router;
