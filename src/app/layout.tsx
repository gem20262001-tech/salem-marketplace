import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SALEM — Сауда жаңа деңгейде",
  description: "Discover trusted stores and brands on SALEM marketplace."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="kk">
      <body>{children}</body>
    </html>
  );
}
