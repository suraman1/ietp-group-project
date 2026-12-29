const { Pool } = require("pg");
const path = require("path");
const fs = require("fs");

const pool = new Pool({
  connectionString: process.env.DB_URL,
  max: 20,
  idleTimeoutMillis: 30000,
});

pool.on("error", (error) => {
  console.error(`Database error ocurred! ${error}`);
});

// Errors are thrown on purpose: the server must not start with a broken database.
const initDB = async () => {
  const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
  await pool.query(fs.readFileSync(schemaPath, "utf8"));
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initDB,
};
