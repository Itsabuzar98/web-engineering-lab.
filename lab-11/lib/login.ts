import { randomBytes, createHash } from "node:crypto";
import { pool } from "./db.ts";
import { verifyPassword } from "./password.ts";

export async function loginUser(
  email: string,
  password: string
) {
  const normalizedEmail = email.toLowerCase().trim();

  const result = await pool.query(
    `SELECT id, name, email, password_hash
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

  if (!user) {
    throw new Error("Invalid email or password.");
  }

  const validPassword = await verifyPassword(
    user.password_hash,
    password
  );

  if (!validPassword) {
    throw new Error("Invalid email or password.");
  }

  const token = randomBytes(32).toString("hex");

  const sessionId = createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  await pool.query(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [sessionId, user.id, expiresAt]
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    token,
  };
}
