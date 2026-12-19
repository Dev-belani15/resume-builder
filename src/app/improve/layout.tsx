import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Upload & Improve Resume",
  description:
    "Upload a PDF or DOCX resume parsed locally in your browser, mask personal details, and get honest AI scoring with accept/reject suggestions.",
};

export default function ImproveLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
