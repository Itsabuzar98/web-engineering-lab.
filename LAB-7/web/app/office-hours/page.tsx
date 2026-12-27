import BookButton from "./BookButton";
import { getOfficeHours } from "../../lib/office-hours";


export default async function OfficeHours() {
  const slots = await getOfficeHours();

  return (
    <section>
      <h1>Office Hours</h1>

      <p>Here are the available office hours:</p>

      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Time</th>
            <th>Location</th>
            <th>Capacity</th>
            <th>Booked</th>
            <th>Seats Left</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {slots.map((slot) => (
            <tr key={slot.id}>
              <td>{slot.day}</td>
              <td>{slot.start} - {slot.end}</td>
              <td>{slot.room}</td>
              <td>{slot.capacity}</td>
              <td>{slot.booked}</td>
              <td>
                {slot.seats_left > 0
                  ? slot.seats_left
                  : "Full"}
              </td>
              <td>
                <BookButton day={slot.day} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}


