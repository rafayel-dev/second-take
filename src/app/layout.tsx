import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument-serif",
});

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Second Take — Independent Film Reviews & Cinema Discovery",
    template: "%s | Second Take",
  },
  description:
    "An independent film review publication featuring curated editor's picks, measured criticism, and thoughtful cinema discovery.",
  openGraph: {
    type: "website",
    siteName: "Second Take",
    title: "Second Take — Independent Film Reviews & Cinema Discovery",
    description:
      "Independent film criticism, editor's picks, and thoughtful cinema discovery.",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Second Take — Independent Film Reviews & Cinema Discovery",
    description:
      "Independent film criticism, editor's picks, and thoughtful cinema discovery.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${geistSans.variable}`}
    >
      <body className="min-h-screen bg-background font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
