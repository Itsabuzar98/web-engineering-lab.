
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lab 11 - Security",
  description: "Authentication, Authorisation and XSS Security Lab",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

