
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getBookingById } from "@/lib/bookings";

export default async function BookingDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const bookingId = Number(id);

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    notFound();
  }

  const booking = await getBookingById(bookingId, user.id);

  if (!booking) {
    notFound();
  }

  return (
    <main>
      <h1>Booking Details</h1>
      <p>Booking ID: {booking.id}</p>
      <p>Student: {booking.student}</p>
      <p>Day: {booking.day}</p>
      <p>Time: {booking.start} - {booking.end}</p>
      <p>Room: {booking.room}</p>
    </main>
  );
}
