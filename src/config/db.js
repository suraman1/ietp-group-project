const { Pool } = require("pg");

const pool = new Pool({
  database: process.env.DB_URL,
  max: 20,
  idleTimeoutMillis: 30000,
});

pool.on("error", (error) => {
  console.error(`Database error ocurred! ${error}`);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
