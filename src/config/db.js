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
  await pool.query(`
    UPDATE users
       SET staff_code = CASE WHEN role = 'kiosk_staff'
         THEN 'STAFF-' || LPAD(id::text, 6, '0')
         ELSE 'DOC-' || LPAD(id::text, 6, '0') END
     WHERE staff_code IS NULL OR BTRIM(staff_code) = '';
    SELECT setval('doctor_id_seq', GREATEST(COALESCE((SELECT MAX(SUBSTRING(staff_code FROM 5)::BIGINT) FROM users WHERE staff_code ~ '^DOC-[0-9]+$'), 0) + 1, 1), false);
    SELECT setval('staff_id_seq', GREATEST(COALESCE((SELECT MAX(SUBSTRING(staff_code FROM 7)::BIGINT) FROM users WHERE staff_code ~ '^STAFF-[0-9]+$'), 0) + 1, 1), false);
  `);
};

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initDB,
};
