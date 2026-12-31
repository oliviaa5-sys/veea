import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GeistSerifRegular } from "geist/font/serif/regular";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mauliv \u2014 Healthcare intelligence and medical research",
  description:
    "Mauliv is a healthcare intelligence and medical research technology company building tools to study how disease patterns vary across communities.",
  icons: { icon: "/favicon.svg" },
};

// Serif: headlines. Sans: everything you read or click. Mono: small labels and figures.
const fonts = [GeistSans, GeistMono, GeistSerifRegular].map((f) => f.variable).join(" ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fonts}>
      <body>{children}</body>
    </html>
  );
}
