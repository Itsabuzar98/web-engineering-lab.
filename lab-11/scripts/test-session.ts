import "dotenv/config";
import { pool } from "../lib/db.ts";
import { registerUser } from "../lib/register.ts";
import { loginUser } from "../lib/login.ts";
import { validateSession } from "../lib/session.ts";

async function main() {
  const email = `session-test-${Date.now()}@example.com`;
  const password = "TestPassword123!";

  try {
    // Create a temporary account
    const user = await registerUser(
      "Session Test User",
      email,
      password
    );

    // Log in and receive a session token
    const login = await loginUser(email, password);

    // Test 1: Valid token
    const validSession = await validateSession(login.token);

    console.log(
      "Valid session accepted:",
      validSession?.id === user.id
    );

    // Test 2: Invalid token
    const invalidSession = await validateSession("invalid-token");

    console.log(
      "Invalid session rejected:",
      invalidSession === null
    );

  } finally {
    await pool.query(
      "DELETE FROM users WHERE email = $1",
      [email]
    );

    await pool.end();
  }
}

main().catch(console.error);
