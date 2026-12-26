import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { GeistSerifRegular } from "geist/font/serif/regular";
import "./globals.css";
import "./square.css"; // Square, hard-edged look. Remove this line to go back to rounded corners and soft edges.

export const metadata: Metadata = {
  title: "Mauliv \u2014 Human intelligence for better AI",
  description: "Human-powered AI data services and a private Mauliv work platform.",
  icons: { icon: "/favicon.svg" },
};

// Serif: headlines. Sans: everything you read or click. Mono: small labels and figures.
const fonts = [GeistSans, GeistMono, GeistSerifRegular].map((f) => f.variable).join(" ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body>{children}</body></html>;
}
