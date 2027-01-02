import { createHash } from "node:crypto";
import { pool } from "./db.ts";
export async function validateSession(token: string) {
  const sessionId = createHash("sha256")
    .update(token)
    .digest("hex");

  const result = await pool.query(
    `SELECT
       users.id,
       users.name,
       users.email,
       users.role,
       sessions.expires_at
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.id = $1
       AND sessions.expires_at > CURRENT_TIMESTAMP`,
    [sessionId]
  );

  if (result.rowCount !== 1) {
    return null;
  }

  return result.rows[0];
}
export async function destroySession(token: string) {
  const sessionId = createHash("sha256")
    .update(token)
    .digest("hex");

  await pool.query(
    `DELETE FROM sessions
     WHERE id = $1`,
    [sessionId]
  );
}
