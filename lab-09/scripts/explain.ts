import { pool } from "../lib/db.ts";

async function main() {
  try {
    // Check whether the test data already exists.
    const countResult = await pool.query(
      "SELECT COUNT(*)::int AS n FROM feedback"
    );

    if (countResult.rows[0].n === 0) {
      await pool.query(`
        INSERT INTO feedback (name, message)
        SELECT
          'Student ' || i,
          'Test message ' || i
        FROM generate_series(1, 20000) AS i
      `);

      console.log("Added 20,000 test rows.");
    } else {
      console.log(
        `Feedback already contains ${countResult.rows[0].n} rows.`
      );
    }

    await pool.query("ANALYZE feedback");

    console.log("\nBEFORE INDEX:");

    const before = await pool.query(
      `EXPLAIN ANALYZE
       SELECT * FROM feedback
       WHERE name = $1`,
      ["Student 12345"]
    );

    for (const row of before.rows) {
      console.log(row["QUERY PLAN"]);
    }

    // Create the index.
    await pool.query(`
      CREATE INDEX IF NOT EXISTS feedback_name_idx
      ON feedback(name)
    `);

    await pool.query("ANALYZE feedback");

    console.log("\nAFTER INDEX:");

    const after = await pool.query(
      `EXPLAIN ANALYZE
       SELECT * FROM feedback
       WHERE name = $1`,
      ["Student 12345"]
    );

    for (const row of after.rows) {
      console.log(row["QUERY PLAN"]);
    }
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Script failed:", error);
  process.exitCode = 1;
});
