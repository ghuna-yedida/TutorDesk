import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { GlassToaster } from "@/components/ui/GlassToaster";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });

export const metadata: Metadata = {
  title: "TutorDesk — Teach smarter. Manage better.",
  description: "A refined workspace connecting tuition centre owners, tutors, students, and families.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" className={geist.variable} suppressHydrationWarning>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
        <GlassToaster />
      </body>
    </html>
  );
}
