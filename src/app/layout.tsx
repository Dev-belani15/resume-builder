import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-ibm-plex-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Resume Builder — Plain-Spoken, Private Resume Editor",
    template: "%s — Resume Builder",
  },
  description:
    "Write a resume from scratch or revise a PDF/DOCX in your browser. Personal details are masked before AI review, and PDF/DOCX downloads are free with no watermark.",
  keywords: [
    "resume builder",
    "ATS resume",
    "private resume editor",
    "free PDF DOCX resume",
  ],
};

// Tiny synchronous script to prevent flash of wrong theme on initial paint
const themeInitScript = `
(function(){
  try {
    var s = localStorage.getItem('resume-builder:theme:v1');
    var d = s === 'dark' || (!s && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (d) { document.documentElement.classList.add('dark'); document.documentElement.style.colorScheme = 'dark'; }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[#FAF9F6] font-sans text-[#141413] antialiased dark:bg-[#111110] dark:text-[#F4F3EE]">
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
