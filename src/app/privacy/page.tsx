import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database, EyeOff, FileCode, Lock, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy Architecture",
  description:
    "Honest explanation of how Resume Builder handles your files, personal details, local storage, and anonymized AI requests.",
};

const flow = [
  {
    icon: FileCode,
    step: "1. File stays in your browser",
    detail:
      "When you upload a PDF or DOCX on /improve, pdf.js (with a locally served worker) and mammoth.js extract the plain text inside your browser memory. The original file is never uploaded to our server.",
  },
  {
    icon: EyeOff,
    step: "2. Identity masked locally",
    detail:
      "Before any AI request leaves your browser, lib/mask.ts replaces your name, email address, phone number, and profile links with placeholders such as {{NAME}}, {{EMAIL}}, {{PHONE}}, and {{LINK_1}}.",
  },
  {
    icon: Lock,
    step: "3. Anonymized text goes to AI",
    detail:
      "When you click Improve with AI, only that masked resume text is posted to our stateless serverless route (/api/improve), which sends it to Groq (openai/gpt-oss-120b) or Gemini Flash-Lite as fallback using server environment keys.",
  },
  {
    icon: ShieldCheck,
    step: "4. Restored locally in your browser",
    detail:
      "The structured JSON response returns directly to your browser, where your original personal details are restored locally. Suggestions are validated so unresolved placeholders or invented numbers are rejected before display.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
          Privacy Architecture
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Honest privacy — explained plainly
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Resume Builder is built so your resume file and personal identity stay
          on your device. It is{" "}
          <strong className="font-semibold text-slate-900">
            not &ldquo;100% offline&rdquo;
          </strong>{" "}
          when you use the AI review button — anonymized text is sent to
          third-party AI providers so they can score and improve your wording.
          Here is the exact lifecycle of your data.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {flow.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  {item.step}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.detail}
                </p>
              </div>
            );
          })}
        </div>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-blue-700" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900">
              What we store (and don&apos;t store)
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Never collected or stored by us
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                <li>• No user accounts, passwords, or email sign-ups</li>
                <li>• No database storing resumes or AI responses</li>
                <li>• No server logs containing resume text or API keys</li>
                <li>• No analytics tracking cookies or ad scripts</li>
                <li>• No watermarks or export gating</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Stored locally in your browser only
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                <li>
                  • Your active resume draft in{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    localStorage
                  </code>{" "}
                  so refreshing doesn&apos;t lose your edits (click{" "}
                  <strong>Clear</strong> in the builder anytime to erase it).
                </li>
                <li>
                  • Your chosen template (
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    clean
                  </code>{" "}
                  or{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
                    detailed
                  </code>
                  ).
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50/70 p-5 text-sm leading-relaxed text-amber-900">
          <h2 className="font-semibold">Good to know before using AI review</h2>
          <p className="mt-1.5">
            Masking removes your name, email, phone numbers, and URLs, but if
            your resume text contains other uniquely identifying details (such
            as a rare street address or very specific private company project
            code), remove them before clicking{" "}
            <strong>Improve with AI</strong>. If you use GitHub repo import,
            your browser calls GitHub&apos;s public API directly for the
            username you enter.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/improve"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            Upload a resume
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/build"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Start from zero
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
