
import Link from "next/link";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header>
          <nav>
            <Link href="/">Home</Link>
            {" | "}
            <Link href="/office-hours">Office Hours</Link>
            {" | "}
            <Link href="/feedback">Feedback</Link>
          </nav>
        </header>

        <main>
          {children}
        </main>
      </body>
    </html>
  );
}

