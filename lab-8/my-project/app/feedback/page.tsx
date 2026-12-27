import { getFeedback } from "@/lib/feedback";
import { submitFeedback } from "./actions";

export default async function FeedbackPage() {
  const feedback = await getFeedback();

  return (
    <main>
      <h1>Feedback</h1>

      <form action={submitFeedback}>
        <div>
          <label htmlFor="name">Your name</label>
          <input
            id="name"
            name="name"
            type="text"
            required
          />
        </div>

        <div>
          <label htmlFor="message">Your feedback</label>
          <textarea
            id="message"
            name="message"
            required
          />
        </div>

        <button type="submit">Submit feedback</button>
      </form>

      <h2>Saved feedback</h2>

      {feedback.length === 0 ? (
        <p>No feedback submitted yet.</p>
      ) : (
        <ul>
          {feedback.map((item) => (
            <li key={item.id}>
              <strong>{item.name}</strong>: {item.message}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
