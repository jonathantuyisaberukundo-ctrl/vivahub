import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VIVAHUB — Connect. Discover. Enjoy.",
  description: "A social, dating and entertainment community.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
