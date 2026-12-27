import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config({ path: ".env" });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

type DatabaseError = Error & {
  code?: string;
  constraint?: string;
};

async function attempt(label: string, action: () => Promise<unknown>) {
  try {
    await action();
    console.log(`${label}: SAVED`);
  } catch (error) {
    const dbError = error as DatabaseError;

    console.log(
      `${label}: REJECTED | Constraint: ${dbError.constraint ?? "unknown"} | Code: ${dbError.code ?? "unknown"}`
    );
  }
}

async function main() {
  try {
    // Find the Friday slot.
    const result = await pool.query(
      "SELECT id FROM slots WHERE day = $1",
      ["Friday"]
    );

    const friday = result.rows[0];

    if (!friday) {
      throw new Error("Friday slot not found. Run the seed SQL first.");
    }

    // Remove only the previous test booking so this script can be rerun.
    await pool.query(
      "DELETE FROM bookings WHERE slot_id = $1 AND student = $2",
      [friday.id, "Ali"]
    );

    console.log("Testing database constraints...\n");

    // Test 1: A booking cannot reference a nonexistent slot.
    await attempt("1. Booking for slot 999", () =>
      pool.query(
        "INSERT INTO bookings (slot_id, student) VALUES ($1, $2)",
        [999, "Ali"]
      )
    );

    // Test 2: Ali's first Friday booking should succeed.
    await attempt("2. Ali books Friday", () =>
      pool.query(
        "INSERT INTO bookings (slot_id, student) VALUES ($1, $2)",
        [friday.id, "Ali"]
      )
    );

    // Test 3: Ali cannot book the same Friday slot twice.
    await attempt("3. Ali books Friday again", () =>
      pool.query(
        "INSERT INTO bookings (slot_id, student) VALUES ($1, $2)",
        [friday.id, "Ali"]
      )
    );

    // Test 4: A slot cannot have zero capacity.
    await attempt("4. A slot with capacity 0", () =>
      pool.query(
        `INSERT INTO slots (day, start, "end", room, capacity)
         VALUES ($1, $2, $3, $4, $5)`,
        ["Saturday", "09:00", "10:00", "Room 1", 0]
      )
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Script failed:", error.message);
  process.exitCode = 1;
});
