import { deleteBooking } from "./actions";
import { requireInstructor } from "@/lib/auth/require-instructor";
import { getAllBookings } from "@/lib/bookings";

export default async function InstructorPage() {
  // Verify instructor permissions first.
  const user = await requireInstructor();

  // Only authorized instructors reach this query.
  const bookings = await getAllBookings();

  return (
    <main>
      <h1>Instructor Dashboard</h1>

      <p>Welcome, {user.name}!</p>

      <h2>All Student Bookings</h2>

      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
       <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>ID</th>
              <th>Student</th>
              <th>Email</th>
              <th>Day</th>
              <th>Time</th>
              <th>Room</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.id}</td>
                <td>{booking.student}</td>
                <td>{booking.email}</td>
                <td>{booking.day}</td>
                <td>
                  {booking.start} - {booking.end}
                </td>
                <td>{booking.room}</td>
                <td>
  <form action={deleteBooking}>
    <input
      type="hidden"
      name="bookingId"
      value={booking.id}
    />
    <button type="submit">
      Delete Booking
    </button>
  </form>
</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
