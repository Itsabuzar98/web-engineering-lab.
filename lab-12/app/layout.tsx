
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lab 12 - SQL Injection and SSRF",
  description: "Web Engineering Security Lab 12",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
