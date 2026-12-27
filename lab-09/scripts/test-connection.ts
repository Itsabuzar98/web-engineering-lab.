import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config({ path: ".env" });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

try {
  const result = await pool.query(
    "SELECT current_database() AS database, current_user AS username"
  );

  console.log("Database connection successful!");
  console.log(result.rows[0]);
} catch (error) {
  console.error("Database connection failed:", error);
} finally {
  await pool.end();
}
