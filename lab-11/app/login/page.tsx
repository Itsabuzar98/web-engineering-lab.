
import { loginUser } from "@/lib/login";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default function LoginPage() {
  async function handleLogin(formData: FormData) {
    "use server";

    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    try {
      const result = await loginUser(email, password);

      const cookieStore = await cookies();

      cookieStore.set("session", result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });
    } catch {
      redirect("/login?error=invalid");
    }

    redirect("/bookings");
  }

  return (
    <main>
      <h1>Login</h1>

      <form action={handleLogin}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
          />
        </div>

        <button type="submit">Login</button>
      </form>
    </main>
  );
}
