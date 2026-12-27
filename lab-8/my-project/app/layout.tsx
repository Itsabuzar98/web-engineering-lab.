import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Feedback App",
  description: "A simple feedback application",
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
