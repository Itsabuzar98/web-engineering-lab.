import { pool } from "@/lib/db";

export async function searchSlots(q: string) {
  const result = await pool.query(
    `SELECT id, day, room
     FROM slots
     WHERE room ILIKE $1`,
    [`%${q}%`]
  );

  return result.rows as {
    id: number;
    day: string;
    room: string;
  }[];
}
