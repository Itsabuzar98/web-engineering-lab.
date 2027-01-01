import "dotenv/config";
import { pool } from "../lib/db.ts";
import { registerUser } from "../lib/register.ts";

async function main() {
  const email = `lab10-test-${Date.now()}@example.com`;

  try {
    // Test 1: Register a new user
    const user = await registerUser(
      "Lab Test User",
      email,
      "TestPassword123!"
    );

    console.log("Registration successful!");
    console.log(user);

    // Test 2: Try registering the same email again
    try {
      await registerUser(
        "Another User",
        email,
        "AnotherPassword123!"
      );
    } catch (error: any) {
      if (error.code === "23505") {
        console.log("Duplicate email rejected successfully!");
      } else {
        throw error;
      }
    }

    // Test 3: Check the stored password
    const result = await pool.query(
      "SELECT password_hash FROM users WHERE email = $1",
      [email]
    );

    console.log(
      "Password stored as Argon2 hash:",
      result.rows[0].password_hash.startsWith("$argon2id$")
    );
  } finally {
    // Remove only this temporary test account
    await pool.query("DELETE FROM users WHERE email = $1", [email]);
    await pool.end();
  }
}

main().catch(console.error);
