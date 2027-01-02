
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getBookingsForUser } from "@/lib/bookings";

export default async function BookingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const bookings = await getBookingsForUser(user.id);

  return (
    <main>
      <h1>My Bookings</h1>

      <p>Welcome, {user.name}!</p>

      {bookings.length === 0 ? (
        <p>You have no bookings.</p>
      ) : (
        <ul>
          {bookings.map((booking) => (
            <li key={booking.id}>
              <p>
                {booking.day}: {booking.start} - {booking.end}
              </p>

              <p>Room: {booking.room}</p>

              <Link href={`/bookings/${booking.id}`}>
                View booking
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
