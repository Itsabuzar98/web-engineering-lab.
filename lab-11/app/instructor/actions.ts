
"use server";

import { pool } from "@/lib/db";
import { requireInstructor } from "@/lib/auth/require-instructor";
import { revalidatePath } from "next/cache";

export async function deleteBooking(formData: FormData) {
  // Always verify permissions on the server.
  await requireInstructor();

  const bookingId = Number(formData.get("bookingId"));

  if (!Number.isSafeInteger(bookingId) || bookingId <= 0) {
    throw new Error("Invalid booking ID.");
  }

  await pool.query(
    "DELETE FROM bookings WHERE id = $1",
    [bookingId]
  );

  revalidatePath("/instructor");
}
