
import "server-only";
import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "./current-user";

export async function requireInstructor() {
  const user = await getCurrentUser();

  // First, check whether the user is logged in.
  if (!user) {
    redirect("/login");
  }

  // Then, check whether the user has instructor privileges.
  if (user.role !== "instructor") {
    notFound();
  }

  return user;
}
