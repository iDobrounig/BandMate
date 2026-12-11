import type { Metadata } from "next";
import { connection } from "next/server";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  Spline_Sans_Mono,
} from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

const mono = Spline_Sans_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "BandMate",
    template: "%s · BandMate",
  },
  description: "Songvorschläge, Noten und Setlisten für die Band",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Alle Seiten dynamisch rendern: Nur so bekommt jede Antwort den CSP-Nonce
  // aus proxy.ts (statisch vorgerenderte Seiten, z.B. /login, hätten keinen
  // und ihre Skripte würden blockiert).
  await connection();
  return (
    <html
      lang="de"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
