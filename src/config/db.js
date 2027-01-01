const { Pool } = require("pg");
const path = require("path");
const fs = require("fs");

const pool = new Pool({
  connectionString: process.env.DB_URL,
  max: 20,
  idleTimeoutMillis: 30000,
});

pool.on("error", (error) => {
  console.error(`Database error occurred! ${error}`);
});

const initDB = async () => {
  const schema = fs.readFileSync(
    path.join(__dirname, "..", "db", "schema.sql"),
    "utf8",
  );
  await pool.query(schema);
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initDB,
};
