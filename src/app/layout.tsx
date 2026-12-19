import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "Resume Builder — Free, Privacy-First AI Resume Builder",
    template: "%s | Resume Builder",
  },
  description:
    "Improve an existing resume or build one from zero with privacy-first AI. Files are parsed in your browser, personal details are masked before AI calls, and PDF/DOCX exports are free with no watermark.",
  keywords: [
    "resume builder",
    "ATS resume",
    "AI resume checker",
    "privacy-first resume",
    "free PDF DOCX resume",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
