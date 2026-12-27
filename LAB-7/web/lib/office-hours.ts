import { pool } from "./db";

export async function getOfficeHours() {
  const result = await pool.query(`
    SELECT
      s.id,
      s.day,
      s.start,
      s."end",
      s.room,
      s.capacity,
      COUNT(b.id)::int AS booked,
      (s.capacity - COUNT(b.id)::int) AS seats_left
    FROM slots s
    LEFT JOIN bookings b
      ON b.slot_id = s.id
    GROUP BY s.id
    ORDER BY s.id;
  `);

  return result.rows;
}
