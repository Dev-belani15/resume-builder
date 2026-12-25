import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
          <div className="max-w-4xl">
            <h1 className="font-serif text-[clamp(2.6rem,6vw,4.75rem)] font-normal leading-[1.03] tracking-[-0.03em] text-[#141413] dark:text-[#F4F3EE]">
              Resume builder
            </h1>

            <p className="mt-6 max-w-2xl text-[17px] leading-[1.55] text-[#57534E] dark:text-[#A6A29A] sm:text-[18.5px]">
              Get a resume quality score as you edit, then export to PDF or DOCX.
            </p>
          </div>

          {/* Two Typographic Doors */}
          <div className="mt-11 grid grid-cols-1 border-y border-[#141413]/20 dark:border-[#F4F3EE]/20 md:grid-cols-2">
            <Link
              href="/improve"
              className="group flex flex-col justify-between gap-6 border-b border-[#141413]/20 py-7 pr-0 transition-colors hover:bg-[#F2F0EB]/70 dark:border-[#F4F3EE]/20 dark:hover:bg-[#181816] md:border-b-0 md:border-r md:pr-9"
            >
              <div>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[#141413] dark:text-[#F4F3EE]">
                  I have a resume
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#A6A29A]">
                  Upload a PDF or DOCX, or paste your resume text.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4332] dark:text-[#74C69D]">
                Upload a resume
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>

            <Link
              href="/build"
              className="group flex flex-col justify-between gap-6 py-7 pl-0 transition-colors hover:bg-[#F2F0EB]/70 dark:hover:bg-[#181816] md:pl-9"
            >
              <div>
                <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.02em] text-[#141413] dark:text-[#F4F3EE]">
                  Build your resume
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#A6A29A]">
                  Add your experience, education, and projects with a live preview.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4332] dark:text-[#74C69D]">
                Open editor
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </section>

      </main>

      <SiteFooter />
    </div>
  );
}
