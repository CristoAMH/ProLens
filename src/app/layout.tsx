import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProLens — eSports Coaching Platform",
  description:
    "Level up your gameplay with professional VOD reviews from top-tier coaches. Upload your VODs, get expert analysis, and dominate the competition.",
  keywords: ["esports", "coaching", "vod review", "gaming", "pro coaching"],
  openGraph: {
    title: "ProLens — eSports Coaching Platform",
    description: "Professional VOD reviews from top-tier coaches",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
