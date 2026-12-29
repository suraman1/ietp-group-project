require("dotenv").config();
const express = require("express");
const session = require("express-session");
const PgStore = require("connect-pg-simple")(session);
const helmet = require("helmet");
const path = require("path");
const router = require("./routes/routes");
const { pool, initDB } = require("./config/db");
const { requireRole } = require("./middleware/auth");
const errorHandler = require("./middleware/errorHandler");

for (const name of ["DB_URL", "SESSION_SECRET"]) {
  if (!process.env[name])
    throw new Error(`Missing environment variable: ${name}`);
}

const app = express();
app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        // Forcing HTTPS breaks CSS/JS when testing over plain HTTP on a LAN.
        upgradeInsecureRequests:
          process.env.NODE_ENV === "production" ? [] : null,
      },
    },
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use((req, res, next) => {
  req.body ??= {};
  next();
});
app.use(express.static(path.join(__dirname, "../public")));
app.use(
  session({
    store: new PgStore({ pool, createTableIfMissing: true }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: "auto", // Secure over HTTPS, still works on local HTTP
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  }),
);

const view = (file) => (req, res) =>
  res.sendFile(path.join(__dirname, "views", file));
app.get("/patient", requireRole("patient"), view("patient.html"));
app.get("/dashboard", requireRole("doctor"), view("dashboard.html"));
app.use(router);
app.use((req, res) => res.status(404).send("Page not found"));
app.use(errorHandler);

const PORT = process.env.PORT || 3500;
initDB()
  .then(() =>
    app.listen(PORT, () => console.log(`Server is running on ${PORT}`)),
  )
  .catch((err) => {
    console.error("Database setup failed:", err);
    process.exit(1);
  });
