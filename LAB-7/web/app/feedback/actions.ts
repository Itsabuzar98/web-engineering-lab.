
"use server";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function submitFeedback(formData: FormData) {
  // 1. Get values from the submitted form
  const name = formData.get("name");
  const email = formData.get("email");
  const message = formData.get("message");

  // 2. Validate the submitted data
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !message.trim()
  ) {
    throw new Error("Please fill in all fields.");
  }

  if (
    name.length > 100 ||
    email.length > 254 ||
    message.length > 2000
  ) {
    throw new Error("The submitted information is too long.");
  }

  // 3. Define the JSON file location
  const dataDirectory = path.join(process.cwd(), "data");
  const filePath = path.join(dataDirectory, "feedback.json");

  // 4. Ensure the data directory exists
  await mkdir(dataDirectory, { recursive: true });

  // 5. Read existing feedback
  let feedback = [];

  try {
    const fileContent = await readFile(filePath, "utf-8");
    feedback = JSON.parse(fileContent);

    if (!Array.isArray(feedback)) {
      throw new Error("Invalid feedback data.");
    }
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      feedback = [];
    } else {
      throw error;
    }
  }

  // 6. Create a new feedback record
  const newFeedback = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };

  // 7. Add the new record
  feedback.push(newFeedback);

  // 8. Save updated feedback
  await writeFile(
    filePath,
    JSON.stringify(feedback, null, 2),
    "utf-8"
  );

  // 9. Refresh the feedback page
  revalidatePath("/feedback");

  // 10. Redirect after successful submission
  redirect("/feedback?success=1");
}

