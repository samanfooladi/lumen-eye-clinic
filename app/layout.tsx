import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { preload } from "react-dom";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lumen Eye Clinic — Private ophthalmology",
  description: "LASIK, cataract surgery and premium lens implants, with unhurried surgeon-led care.",
};

export const viewport: Viewport = {
  themeColor: "#0b0a09",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Hero poster is the LCP candidate: fetch it at high priority.
  preload("/poster.jpg", { as: "image", fetchPriority: "high" });

  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="bg-ink font-sans text-ivory">{children}</body>
    </html>
  );
}
