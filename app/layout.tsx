import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shortlist — run your placement season",
  description:
    "A placement pipeline tracker for students: every application, interview round and deadline in one workspace.",
  openGraph: {
    title: "Shortlist — run your placement season",
    description:
      "Every application, interview round and deadline in one workspace. Built for campus placement season.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#16160F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
