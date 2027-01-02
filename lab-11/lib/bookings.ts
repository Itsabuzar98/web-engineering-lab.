
import "server-only";
import { pool } from "./db.ts";


export async function getBookingById(
  id: number,
  userId: number
) {
  const result = await pool.query(
    `SELECT
       bookings.id,
       bookings.slot_id,
       bookings.user_id,
       users.name AS student,
       slots.day,
       slots.start,
       slots."end",
       slots.room
     FROM bookings
     JOIN users ON users.id = bookings.user_id
     JOIN slots ON slots.id = bookings.slot_id
     WHERE bookings.id = $1
       AND bookings.user_id = $2`,
    [id, userId]
  );

  return result.rows[0] ?? null;
}

// Get all bookings belonging to one user.
export async function getBookingsForUser(userId: number) {
  const result = await pool.query(
    `SELECT
       bookings.id,
       slots.day,
       slots.start,
       slots."end",
       slots.room
     FROM bookings
     JOIN slots ON slots.id = bookings.slot_id
     WHERE bookings.user_id = $1
     ORDER BY bookings.id`,
    [userId]
  );

  return result.rows;
}

export async function getAllBookings() {
  const result = await pool.query(
    `SELECT
       bookings.id,
       users.name AS student,
       users.email,
       slots.day,
       slots.start,
       slots."end",
       slots.room
     FROM bookings
     JOIN users ON users.id = bookings.user_id
     JOIN slots ON slots.id = bookings.slot_id
     ORDER BY bookings.id`
  );

  return result.rows;
}
