
"use server";

import { addFeedback } from "@/lib/feedback";
import { revalidatePath } from "next/cache";

export async function submitFeedback(formData: FormData) {
  const name = formData.get("name");
  const message = formData.get("message");

  if (
    typeof name !== "string" ||
    typeof message !== "string" ||
    !name.trim() ||
    !message.trim()
  ) {
    return {
      success: false,
      message: "Name and message are required.",
    };
  }

  await addFeedback(name.trim(), message.trim());

  revalidatePath("/feedback");

  return {
    success: true,
    message: "Feedback submitted successfully!",
  };
}

