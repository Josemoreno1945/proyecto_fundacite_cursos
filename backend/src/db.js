import 'dotenv/config';
import pg from "pg";

const { Pool } = pg;

const use_ssl = process.env.NODE_ENV === "production" || process.env.DB_SSL === "true";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ...(use_ssl && {
    ssl: { rejectUnauthorized: false },
  }),
});

pool.on("error", (err) => {
  console.error("Error inesperado en el pool de PostgreSQL:", err.message);
});

export { pool };
