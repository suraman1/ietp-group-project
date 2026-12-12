require("dotenv").config();
const express = require("express");
const session = require("express-session");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");
const { rateLimit } = require("express-rate-limit");
const router = require("./routes/routes");
const { initDB } = require("./config/db");
const { requireAuth } = require("./middleware/auth");

const PORT = process.env.PORT || 3500;
const rateLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

const app = express();
const publicPath = path.join(__dirname, "../public");

initDB();
console.log('Connected to db successfully');

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(rateLimiter);
app.set("trust proxy", 1);
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV==="production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));
app.use(helmet());
app.use(cors());

app.get("/welcome.html", requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "../views/", "welcome.html"));
});

app.use(express.static(publicPath));
app.use(router);

app.get("/{*all}", (req, res) => {
    res.sendFile('index.html', { root: publicPath});
});

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});

