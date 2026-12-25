import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "Plain-spoken explanation of how Resume Builder parses files locally, masks identity before AI review, and stores nothing on any server.",
};

const flow = [
  {
    step: "01",
    title: "Your file stays in your browser",
    detail:
      "When you upload a PDF or DOCX on /improve, pdf.js (with a locally served worker) and mammoth.js extract plain text inside browser memory. The original file is never sent over the network.",
  },
  {
    step: "02",
    title: "Identity is masked before any request",
    detail:
      "Before clicking Improve with AI sends anything, lib/mask.ts replaces your name, email address, phone number, and profile links with placeholders such as {{NAME}}, {{EMAIL}}, {{PHONE}}, and {{LINK_1}}.",
  },
  {
    step: "03",
    title: "Anonymized text goes to AI",
    detail:
      "Only that masked text is posted to our stateless serverless route (/api/improve), protected by per-IP rate limiting and SHA-256 idempotency keys. It forwards to Groq (openai/gpt-oss-120b) or Gemini Flash-Lite fallback without logging or storing content.",
  },
  {
    step: "04",
    title: "Restored locally on return",
    detail:
      "Your real contact details are put back inside your browser. Every suggested rewrite is checked locally so unresolved placeholders or newly invented numbers are rejected automatically.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-[#1B4332] dark:text-[#74C69D]">
          Privacy Architecture
        </p>
        <h1 className="mt-3 font-serif text-4xl font-normal tracking-[-0.025em] text-[#141413] dark:text-[#F4F3EE] sm:text-5xl">
          Honest privacy, in plain English.
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#57534E] dark:text-[#A6A29A]">
          This tool is built so your resume file and identity stay on your
          device. It is <strong className="font-semibold text-[#141413] dark:text-[#F4F3EE]">not &ldquo;100% offline&rdquo;</strong> when you ask for AI feedback — masked text is sent to third-party AI providers. Here is exactly what happens at each step.
        </p>

        <div className="mt-12 divide-y divide-[#E4E1D9] border-y border-[#E4E1D9] dark:divide-[#2C2B27] dark:border-[#2C2B27]">
          {flow.map((item) => (
            <div
              key={item.step}
              className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-6"
            >
              <span className="font-mono text-xs font-medium text-[#1B4332] dark:text-[#74C69D] sm:col-span-1">
                {item.step}
              </span>
              <h2 className="font-serif text-xl font-medium text-[#141413] dark:text-[#F4F3EE] sm:col-span-4">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A6A29A] sm:col-span-7">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div className="border-t-2 border-[#1B4332] pt-4 dark:border-[#74C69D]">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#1B4332] dark:text-[#74C69D]">
              Never collected or stored by us
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#141413] dark:text-[#E5E3DC]">
              <li>— No user accounts, passwords, or email sign-ups</li>
              <li>— No database holding resumes or AI responses</li>
              <li>— No server logs containing resume text or API keys</li>
              <li>— No tracking cookies or advertising scripts</li>
              <li>— No watermarks or export gating</li>
            </ul>
          </div>

          <div className="border-t-2 border-[#141413]/25 pt-4 dark:border-[#F4F3EE]/25">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#57534E] dark:text-[#A6A29A]">
              Stored locally in your browser only
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#141413] dark:text-[#E5E3DC]">
              <li>
                — Your draft in{" "}
                <code className="rounded bg-[#F2F0EB] px-1.5 py-0.5 font-mono text-xs dark:bg-[#1F1F1C]">
                  localStorage
                </code>{" "}
                so refreshing never loses edits (click <strong>Clear</strong> anytime).
              </li>
              <li>
                — Your chosen template (
                <code className="rounded bg-[#F2F0EB] px-1.5 py-0.5 font-mono text-xs dark:bg-[#1F1F1C]">
                  clean
                </code>{" "}
                or{" "}
                <code className="rounded bg-[#F2F0EB] px-1.5 py-0.5 font-mono text-xs dark:bg-[#1F1F1C]">
                  detailed
                </code>
                ) and light/dark preference.
              </li>
            </ul>
          </div>
        </section>

        <section className="mt-10 border-l-2 border-[#9A3412] bg-[#F2F0EB]/70 py-4 pl-5 pr-5 text-sm leading-relaxed text-[#57534E] dark:border-[#F59E0B] dark:bg-[#181816] dark:text-[#A6A29A]">
          <strong className="font-semibold text-[#141413] dark:text-[#F4F3EE]">
            One practical note:
          </strong>{" "}
          Masking strips your name, email, phone numbers, and URLs, but remove
          any unusually specific private details (such as a home street address
          or confidential internal codename) before clicking{" "}
          <strong>Improve with AI</strong>. GitHub import contacts GitHub&apos;s
          public API directly from your browser.
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/improve"
            className="inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-4 py-2.5 text-sm font-medium text-[#FAF9F6] hover:bg-[#143225] dark:bg-[#74C69D] dark:text-[#111110]"
          >
            Upload a resume
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/build"
            className="rounded-md border border-[#E4E1D9] px-4 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#F2F0EB] dark:border-[#2C2B27] dark:text-[#F4F3EE] dark:hover:bg-[#181816]"
          >
            Open editor
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
