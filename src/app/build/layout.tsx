import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Start From Zero Builder",
  description:
    "Build a single-column ATS-safe resume with live preview, two templates, GitHub project import, and free PDF/DOCX export.",
};

export default function BuildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
