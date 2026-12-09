
import { submitFeedback } from "./actions";

type FeedbackPageProps = {
  searchParams: Promise<{
    success?: string;
  }>;
};

export default async function Feedback({
  searchParams,
}: FeedbackPageProps) {
  const params = await searchParams;

  return (
    <section>
      <h1>Feedback</h1>

      <p>
        We value your feedback. Please share
        your experience with us.
      </p>

      {params.success === "1" && (
        <p role="status">
          Thank you! Your feedback was saved successfully.
        </p>
      )}

      <form action={submitFeedback}>
        <div>
          <label htmlFor="name">Your Name:</label>
          <br />
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Enter your name"
            required
            maxLength={100}
          />
        </div>

        <br />

        <div>
          <label htmlFor="email">Email Address:</label>
          <br />
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter your email"
            required
            maxLength={254}
          />
        </div>

        <br />

        <div>
          <label htmlFor="message">Your Feedback:</label>
          <br />
          <textarea
            id="message"
            name="message"
            placeholder="Write your feedback..."
            rows={5}
            required
            maxLength={2000}
          />
        </div>

        <br />

        <button type="submit">
          Submit Feedback
        </button>
      </form>
    </section>
  );
}

