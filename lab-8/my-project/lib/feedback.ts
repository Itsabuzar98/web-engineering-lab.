
import { promises as fs } from "node:fs";
import path from "node:path";

// Feedback data structure
export type Feedback = {
  id: number;
  name: string;
  message: string;
};

// JSON file location
const filePath = path.join(process.cwd(), "feedback.json");

// Get all feedback records
export async function getFeedback(): Promise<Feedback[]> {
  try {
    const data = await fs.readFile(filePath, "utf-8");

    return JSON.parse(data) as Feedback[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }
}

// Add a new feedback record
export async function addFeedback(
  name: string,
  message: string
): Promise<Feedback> {
  const feedback = await getFeedback();

  const newFeedback: Feedback = {
    id: Date.now(),
    name,
    message,
  };

  feedback.push(newFeedback);

  await fs.writeFile(
    filePath,
    JSON.stringify(feedback, null, 2),
    "utf-8"
  );

  return newFeedback;
}

