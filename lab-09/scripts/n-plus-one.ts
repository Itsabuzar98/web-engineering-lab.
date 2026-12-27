import { pool } from "../lib/db.ts";

async function main() {
  try {
    console.log("Version A: N+1 queries");

    let queryCount = 0;

    const slots = await pool.query(
      "SELECT * FROM slots ORDER BY id"
    );

    queryCount++;

    for (const slot of slots.rows) {
      const bookings = await pool.query(
        "SELECT * FROM bookings WHERE slot_id = $1",
        [slot.id]
      );

      queryCount++;

      console.log(`${slot.day}: ${bookings.rowCount} booked`);
    }

    console.log(`Version A used ${queryCount} queries.`);

    console.log("\nVersion B: One optimized query");

    queryCount = 0;

    const result = await pool.query(`
      SELECT
        s.id,
        s.day,
        s.capacity,
        COUNT(b.id)::int AS booked
      FROM slots s
      LEFT JOIN bookings b ON b.slot_id = s.id
      GROUP BY s.id
      ORDER BY s.id
    `);

    queryCount++;

    for (const slot of result.rows) {
      console.log(`${slot.day}: ${slot.booked} booked`);
    }

    console.log(`Version B used ${queryCount} query.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Script failed:", error);
  process.exitCode = 1;
});
