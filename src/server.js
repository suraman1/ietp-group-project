require("dotenv").config();
const express = require("express");
const path = require("path");
const router = require("./routes/routes");
const { initDB } = require("./config/db");

const PORT = process.env.PORT || 3500;

const app = express();
const publicPath = path.join(__dirname, "../public");

initDB();
console.log('Connected to db successfully');

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(express.static(publicPath));
app.use(router);

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
});
