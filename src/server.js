require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const path = require("path");
const rateLimiter = require("express-rate-limit");
const router = require("./routes/routes");

const PORT = process.env.PORT || 3500;

const app = express();
const publicPath = path.join(__dirname, "..", "public");

app.use(helmet());
app.use(cors());
app.use(express.static(publicPath));

app.use(router);
app.get("*", (req, res) => {
    return res.sendFile(publicPath, 'welcome.html');
})

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});

