import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist=Geist({subsets:["latin"],variable:"--font-geist-sans",display:"swap"});

export const metadata: Metadata = {
  title: "TutorDesk",
  description: "Tuition and coaching centre management",
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="en" data-theme="dark" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
