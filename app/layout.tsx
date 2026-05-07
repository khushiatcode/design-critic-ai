import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  display: "swap",
  weight: ["500", "700"],
  variable: "--font-condensed"
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500"],
  variable: "--font-mono"
});

const barlow = Barlow({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  variable: "--font-body"
});

export const metadata: Metadata = {
  title: "DesignCritic AI",
  description: "AI-powered critique for product design screenshots."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${barlowCondensed.variable} ${ibmPlexMono.variable} ${barlow.variable} font-body antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
