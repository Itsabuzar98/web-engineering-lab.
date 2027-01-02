
import "server-only";
import { pool } from "./db.ts";

export async function getFeedback() {
  const result = await pool.query(
    `SELECT
       feedback.id,
       feedback.message,
       feedback.created_at,
       users.name AS student
     FROM feedback
     LEFT JOIN users ON users.id = feedback.user_id
     ORDER BY feedback.created_at DESC`
  );

  return result.rows;
}
