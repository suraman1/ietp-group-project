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

const initDB = async () => {
    try {
        const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
        if (!fs.existsSync(schemaPath)) {
            console.error(`DB initialization failed!`);
            return;
        }
        const schema = fs.readFileSync(schemaPath, 'utf8');
        await pool.query(schema);
    } catch (error) {
        console.error(error);
    }
}

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
  initDB
};
