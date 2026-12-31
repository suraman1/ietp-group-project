require("dotenv").config();
const express = require("express");
const session = require("express-session");
const helmet = require("helmet");
const path = require("path");
const router = require("./routes/routes");
const errorHandler = require("./middleware/errorHandler");
const { initDB } = require("./config/db");

const missing = ["DB_URL", "SESSION_SECRET", "DEVICE_KEY"].filter(
  (name) => !process.env[name],
);
if (missing.length) {
  console.error(`Missing settings: ${missing.join(", ")}`);
  process.exit(1);
}

const PORT = process.env.PORT || 3500;
const app = express();

app.set("trust proxy", 1);
app.use(
  helmet({
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  }),
);
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "../public")));
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: "auto",
      maxAge: 8 * 60 * 60 * 1000,
    },
  }),
);
app.use(router);
app.use(errorHandler);

initDB()
  .then(() =>
    app.listen(PORT, () =>
      console.log(`Database ready. Server is running on ${PORT}`),
    ),
  )
  .catch((error) => {
    console.error("Could not start:", error.message);
    process.exit(1);
  });
