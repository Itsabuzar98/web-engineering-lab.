import { pool } from "./db.ts";
import { hashPassword } from "./password.ts";

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const passwordHash = await hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email.toLowerCase().trim(), passwordHash]
  );

  return result.rows[0];
}
