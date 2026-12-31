const crypto = require("crypto");

const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Please log in" });
  }
  next();
};

const requirePatient = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== "patient")
    return res.status(401).json({ error: "Patient login required" });
  next();
};

const requireDoctor = (req, res, next) => {
  if (!req.session.user)
    return res.status(401).json({ error: "Please log in" });
  if (req.session.user.role !== "doctor")
    return res.status(403).json({ error: "Doctor access required" });
  next();
};

const hasDeviceKey = (req) => {
  const given = Buffer.from(req.get("x-device-key") || "");
  const expected = Buffer.from(process.env.DEVICE_KEY || "");
  return (
    expected.length > 0 &&
    given.length === expected.length &&
    crypto.timingSafeEqual(given, expected)
  );
};

const requireKioskStaff = (req, res, next) => {
  if (!req.session.user)
    return res.status(401).json({ error: "Please log in" });
  if (req.session.user.role !== "kiosk_staff")
    return res.status(403).json({ error: "Kiosk staff access required" });
  next();
};

const requireDevice = (req, res, next) =>
  hasDeviceKey(req)
    ? next()
    : res.status(401).json({ error: "Invalid sensor device credentials" });

const requireDeviceOrStaff = (req, res, next) => {
  if (req.session.user?.role === "kiosk_staff" || hasDeviceKey(req))
    return next();
  if (!req.session.user)
    return res.status(401).json({ error: "Please log in" });
  return res.status(403).json({ error: "Kiosk staff access required" });
};

module.exports = {
  requireAuth,
  requireDoctor,
  requirePatient,
  requireKioskStaff,
  requireDevice,
  requireDeviceOrStaff,
};
