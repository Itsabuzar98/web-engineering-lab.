
import "server-only";
import { cookies } from "next/headers";
import { validateSession } from "../session.ts";

export async function getCurrentUser() {
  const cookieStore = await cookies();

  const token = cookieStore.get("session")?.value;

  if (!token) {
    return null;
  }

  const user = await validateSession(token);

  return user;
}
