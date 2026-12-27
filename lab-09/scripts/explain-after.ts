import { pool } from "./../lib/db.ts";

async function main() {
  try {
    await pool.query("ANALYZE feedback");

    console.log("AFTER INDEX:");

    const result = await pool.query(
      `EXPLAIN ANALYZE
       SELECT * FROM feedback
       WHERE name = $1`,
      ["Student 12345"]
    );

    for (const row of result.rows) {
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

