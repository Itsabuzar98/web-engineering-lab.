import "dotenv/config";
import { pool } from "../lib/db.ts";
import { registerUser } from "../lib/register.ts";
import { loginUser } from "../lib/login.ts";
import { createHash } from "node:crypto";

async function main() {
  const email = `login-test-${Date.now()}@example.com`;
  const password = "CorrectPassword123!";

  try {
    // Create a temporary user
    const user = await registerUser(
      "Login Test User",
      email,
      password
    );

    console.log("Test user created:", user.email);

    // Test 1: Correct password
    const login = await loginUser(email, password);

    console.log("Correct password accepted:", !!login.token);
    console.log("User:", login.user.name);

    // Test 2: Wrong password
    try {
      await loginUser(email, "WrongPassword123!");
    } catch (error: any) {
      console.log("Wrong password rejected:", error.message);
    }

    // Test 3: Check session in database
    const sessionId = createHash("sha256")
      .update(login.token)
      .digest("hex");

    const session = await pool.query(
      `SELECT user_id, expires_at
       FROM sessions
       WHERE id = $1`,
      [sessionId]
    );

    console.log("Session saved:", session.rowCount === 1);
    console.log("Session belongs to user:", session.rows[0]?.user_id === user.id);

  } finally {
    await pool.query(
      "DELETE FROM users WHERE email = $1",
      [email]
    );
    await pool.end();
  }
}

main().catch(console.error);
