import LivePreview from "./LivePreview";
import { getFeedback } from "@/lib/feedback";

export default async function FeedbackPage() {
  const feedback = await getFeedback();

  return (
    <main>
      <h1>Student Feedback</h1>

      {feedback.length === 0 ? (
        <p>No feedback available.</p>
      ) : (
        <ul>
          {feedback.map((item) => (
            <li key={item.id}>
              <strong>{item.student ?? "Anonymous"}</strong>
              <p>{item.message}</p>
            </li>
          ))}
        </ul>
      )}
<LivePreview />
    </main>
  );
}
