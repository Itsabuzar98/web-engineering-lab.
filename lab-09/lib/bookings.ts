import { pool } from "./db.ts";

export async function bookSlot(
  day: string,
  student: string
): Promise<string> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock this slot so concurrent bookings must wait.
    const slotResult = await client.query(
      `SELECT id, capacity
       FROM slots
       WHERE day = $1
       FOR UPDATE`,
      [day]
    );

    const slot = slotResult.rows[0];

    if (!slot) {
      throw new Error(`There is no slot on ${day}.`);
    }

    // Count existing bookings for this slot.
    const bookingResult = await client.query(
      `SELECT COUNT(*)::int AS taken
       FROM bookings
       WHERE slot_id = $1`,
      [slot.id]
    );

    const taken = bookingResult.rows[0].taken;

    if (taken >= slot.capacity) {
      throw new Error(`${day} is full.`);
    }

    // Add the new booking.
    await client.query(
      `INSERT INTO bookings (slot_id, student)
       VALUES ($1, $2)`,
      [slot.id, student]
    );

    await client.query("COMMIT");

    return `${student} booked ${day} (${taken + 1} of ${slot.capacity} seats).`;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
