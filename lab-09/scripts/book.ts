import { pool } from "../lib/db.ts";
import { bookSlot } from "../lib/bookings.ts";

async function main() {
  try {
    // Clean up only this exercise's previous test bookings.
    await pool.query(`
      DELETE FROM bookings
      WHERE student IN ('Sara', 'Omar', 'Zain', 'Hina', 'Zara', 'Bilal')
      AND slot_id IN (
        SELECT id FROM slots
        WHERE day IN ('Monday', 'Wednesday')
      )
    `);

    console.log("Part 1: the seat check");

    for (const student of ["Sara", "Omar", "Zain"]) {
      try {
        console.log(await bookSlot("Monday", student));
      } catch (error) {
        console.log(`Refused: ${(error as Error).message}`);
      }
    }

    console.log("\nPart 2: all or nothing");

    const wednesdayResult = await pool.query(
      "SELECT id FROM slots WHERE day = $1",
      ["Wednesday"]
    );

    const wednesday = wednesdayResult.rows[0];

    if (!wednesday) {
      throw new Error("Wednesday slot not found.");
    }

    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      await client.query(
        "INSERT INTO bookings (slot_id, student) VALUES ($1, $2)",
        [wednesday.id, "Hina"]
      );

      await client.query(
        "INSERT INTO bookings (slot_id, student) VALUES ($1, $2)",
        [wednesday.id, "Zara"]
      );

      // This fails because slot 999 does not exist.
      await client.query(
        "INSERT INTO bookings (slot_id, student) VALUES ($1, $2)",
        [999, "Bilal"]
      );

      await client.query("COMMIT");
    } catch {
      await client.query("ROLLBACK");
      console.log("The transaction failed on Bilal's booking.");
    } finally {
      client.release();
    }

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS n
       FROM bookings
       WHERE slot_id = $1`,
      [wednesday.id]
    );

    console.log(
      `Wednesday bookings saved: ${countResult.rows[0].n}`
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Script failed:", error);
  process.exitCode = 1;
});
