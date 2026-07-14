// app/layout.tsx
import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

// Configure DM Sans with a CSS variable so Tailwind can talk to it
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-dm-sans", // <-- Added this
});

export const metadata: Metadata = {
  title: "DevBase | Developer Knowledge & Incidents",
  description:
    "Knowledge base and incident tracking for fast-moving software teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Apply the font variable to the HTML element
    <html lang="en" className={`h-full antialiased ${dmSans.variable}`}>
      <body
        // Use 'font-sans' here so Tailwind picks up our new custom default
        className="font-sans h-full bg-gray-50 text-gray-900 overflow-x-hidden"
      >
        {children}
      </body>
    </html>
  );
}
