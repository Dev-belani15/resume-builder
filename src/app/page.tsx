import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  EyeOff,
  FileCode2,
  FileUp,
  Github,
  Lock,
  PenLine,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserX,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const steps = [
  {
    number: "01",
    title: "Upload or start from zero",
    description:
      "Drop a PDF or DOCX to parse it directly in your browser, paste plain text, or fill the guided single-column builder.",
  },
  {
    number: "02",
    title: "Mask identity & review AI fixes",
    description:
      "Your name, email, phone, and links are replaced with placeholders before any AI call. Review the score and accept or reject each suggestion.",
  },
  {
    number: "03",
    title: "Export free PDF or DOCX",
    description:
      "Switch between 1-page clean and 2-page detailed ATS-safe templates, then download crisp PDF or editable DOCX with zero watermark.",
  },
];

const features = [
  {
    icon: ShieldCheck,
    title: "Local file parsing",
    description:
      "PDF and DOCX files are decoded inside your browser with pdf.js (local worker) and mammoth.js. Your original file is never uploaded.",
  },
  {
    icon: Lock,
    title: "Automatic identity masking",
    description:
      "Name, email, phone number, and profile URLs are masked locally before AI calls and restored strictly inside your browser.",
  },
  {
    icon: SlidersHorizontal,
    title: "You approve every edit",
    description:
      "Every AI suggestion appears as before/after with Accept and Reject controls. Nothing silently overwrites your resume or invents metrics.",
  },
  {
    icon: CheckCircle2,
    title: "Single-column ATS-safe",
    description:
      "Two clean templates — 1-page clean and 2-page detailed — with zero tables, zero text boxes, and page breaks that never split lines.",
  },
  {
    icon: Download,
    title: "Free PDF & DOCX export",
    description:
      "Print-ready PDF via browser print stylesheets and real editable .docx files generated locally. No watermark, no paywall, no sign-up.",
  },
  {
    icon: Github,
    title: "GitHub project import",
    description:
      "Pull public repositories straight from GitHub into your Projects section in one click, complete with languages, topics, and links.",
  },
];

const privacyPipeline = [
  {
    icon: FileCode2,
    label: "Local Parse",
    sub: "PDF/DOCX stays in browser",
  },
  {
    icon: EyeOff,
    label: "Mask PII",
    sub: "{{NAME}}, {{EMAIL}}, {{PHONE}}",
  },
  {
    icon: Sparkles,
    label: "AI Review",
    sub: "Masked text only · No logs",
  },
  {
    icon: ShieldCheck,
    label: "Restore Locally",
    sub: "Accept or reject every fix",
  },
];

const faqs = [
  {
    q: "Is my resume stored anywhere?",
    a: "No. There are no accounts and no database. Your uploaded file is parsed locally in your browser, and your work-in-progress draft is saved only in your browser's localStorage so refreshing doesn't lose your edits.",
  },
  {
    q: "What actually gets sent to the AI provider?",
    a: "Only when you click Improve with AI, your browser replaces your name, email, phone number, and profile links with placeholders (like {{NAME}} or {{EMAIL}}) and sends that anonymized resume text to our serverless endpoint, which forwards it to Groq (or Gemini Flash-Lite as fallback) without logging or storing it.",
  },
  {
    q: "Will AI invent experience, metrics, or degrees?",
    a: "No. The prompt strictly forbids inventing companies, numbers, degrees, or experience. Our UI also validates AI suggestions and automatically rejects anything containing unresolved placeholders or brand-new numbers not present in your original text.",
  },
  {
    q: "Are PDF and DOCX downloads really free with no watermark?",
    a: "Yes. Both templates export directly from your browser as clean PDF (via window.print) and editable DOCX (via the docx library) with no login, no limit, and no watermark.",
  },
  {
    q: "What if I upload a scanned or image-only PDF?",
    a: "If a PDF contains no selectable text, the parser tells you clearly instead of failing silently, and you can paste your resume text manually or start from zero in the builder.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="hero-canvas border-b border-slate-200/80">
          <div className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left: Copy + Two Doors */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/90 px-3.5 py-1 text-xs font-medium text-blue-700">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Free · No login · No watermark · ATS-safe
                </div>

                <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.1]">
                  Build or improve your resume with{" "}
                  <span className="text-blue-700">privacy-first AI</span>
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Get honest ATS scoring, sharper bullet rewrites you approve
                  one by one, and single-column templates exported to PDF and
                  DOCX for free.
                </p>

                <p className="mt-4 inline-flex flex-wrap items-center gap-2 text-sm font-medium text-slate-800">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-blue-700"
                    aria-hidden="true"
                  />
                  <span>
                    Your resume file and identity never leave your device.
                  </span>
                  <span className="font-normal text-slate-500">
                    (Only anonymized text goes to AI.)
                  </span>
                </p>

                {/* Two Doors */}
                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Link
                    href="/improve"
                    className="group flex flex-col justify-between rounded-2xl border-2 border-blue-700 bg-blue-700 p-5 text-white shadow-sm transition-all hover:bg-blue-800 hover:shadow-md"
                  >
                    <div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
                        <FileUp className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h2 className="mt-4 text-lg font-semibold tracking-tight">
                        I have a resume
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-blue-100">
                        Upload PDF/DOCX (parsed locally) or paste text for an AI
                        score &amp; before/after fixes.
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold">
                      Upload &amp; improve
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>

                  <Link
                    href="/build"
                    className="group flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-5 text-slate-900 shadow-xs transition-all hover:border-blue-700 hover:shadow-md"
                  >
                    <div>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white transition-colors group-hover:bg-blue-700">
                        <PenLine className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h2 className="mt-4 text-lg font-semibold tracking-tight">
                        Start from zero
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Guided form with live single-column preview, GitHub
                        import, and instant free export.
                      </p>
                    </div>
                    <div className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-blue-700">
                      Open builder
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                </div>
              </div>

              {/* Right: Live product preview card */}
              <div className="lg:col-span-5" aria-hidden="true">
                <div className="relative mx-auto max-w-md rounded-2xl border border-slate-200/90 bg-slate-100/90 p-4 shadow-lg shadow-slate-900/5">
                  {/* Top mock toolbar */}
                  <div className="mb-3 flex items-center justify-between text-[11px] font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-xs">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      PII masked locally
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 tabular-nums">
                      Score: 88 / 100
                    </span>
                  </div>

                  {/* Mock single-column resume sheet */}
                  <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                    <div className="border-b border-slate-100 pb-3 text-center">
                      <div className="text-sm font-bold text-slate-900">
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] text-blue-700">
                          {"{{NAME}}"}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Full-Stack Software Engineer
                      </p>
                      <div className="mt-1.5 flex flex-wrap justify-center gap-1.5 font-mono text-[10px] text-blue-700">
                        <span className="rounded bg-blue-50 px-1.5 py-0.5">
                          {"{{EMAIL}}"}
                        </span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5">
                          {"{{PHONE}}"}
                        </span>
                        <span className="rounded bg-blue-50 px-1.5 py-0.5">
                          {"{{LINK_1}}"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <p className="border-b border-blue-700 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                        Experience
                      </p>
                      <div className="mt-2 flex justify-between text-[11px]">
                        <span className="font-semibold text-slate-900">
                          Software Engineer · Northstar
                        </span>
                        <span className="text-slate-500">2023 – Present</span>
                      </div>
                    </div>

                    {/* Inline before/after diff preview */}
                    <div className="mt-3 space-y-2 rounded-lg border border-blue-100 bg-blue-50/50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                          Suggested bullet improvement
                        </span>
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                          <Check className="h-2.5 w-2.5" /> Accept
                        </span>
                      </div>
                      <p className="text-[10.5px] leading-snug text-slate-500 line-through">
                        Worked on dashboard loading speed and APIs.
                      </p>
                      <p className="text-[10.5px] font-medium leading-snug text-slate-900">
                        Migrated analytics dashboard to Next.js App Router,
                        improving initial load performance.
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[10px] text-slate-500">
                      <span>Single-column · ATS-safe</span>
                      <span className="font-medium text-slate-700">
                        PDF &amp; DOCX · No watermark
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                How it works
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Three calm steps from draft to application-ready
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold tracking-wider text-blue-700 tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-20 border-y border-slate-200/80 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                Features
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Everything you need, none of the paywall traps
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition-colors hover:border-blue-200 hover:bg-white"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-100">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Privacy Promise */}
        <section id="privacy" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/90 via-white to-blue-50/60 p-7 shadow-xs sm:p-10">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                  <UserX className="h-4 w-4" aria-hidden="true" />
                  Honest Privacy Architecture
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Your file and identity stay local. Only masked text goes to
                  AI.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                  We don&apos;t upload your PDF/DOCX, we don&apos;t create
                  accounts, and we don&apos;t store your resume in any database.
                  When you request AI review, your browser masks personal
                  details before sending anonymized text — then restores them
                  locally.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {privacyPipeline.map((node, idx) => {
                  const Icon = node.icon;
                  return (
                    <div
                      key={node.label}
                      className="flex items-start gap-3 rounded-xl border border-blue-200/80 bg-white p-4 shadow-xs"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-blue-700 tabular-nums">
                          Step {idx + 1}
                        </p>
                        <p className="text-sm font-semibold text-slate-900">
                          {node.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {node.sub}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6">
                <Link
                  href="/privacy"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
                >
                  Read the full privacy architecture
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="scroll-mt-20 border-t border-slate-200/80 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                FAQ
              </p>
              <h2
                id="faq-heading"
                className="mt-2 text-3xl font-bold tracking-tight text-slate-900"
              >
                Straight answers about privacy, AI, and exports
              </h2>
            </div>

            <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-slate-50/40">
              {faqs.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary className="px-6 py-5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:text-base">
                    <ChevronDown
                      className="faq-chevron"
                      aria-hidden="true"
                    />
                    <span>{item.q}</span>
                  </summary>
                  <div className="pb-5 pl-13 pr-6 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
