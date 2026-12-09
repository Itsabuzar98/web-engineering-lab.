
import BookButton from "./BookButton";

export default async function OfficeHours() {
  const data = await import("./slots.json");
  const slots = data.default.slots;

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
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {slots.map((slot) => (
            <tr key={slot.day}>
              <td>{slot.day}</td>
              <td>{slot.time}</td>
              <td>{slot.location}</td>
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

