import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center px-4 py-24">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#1B4332] dark:text-[#74C69D]">
          404 · Not found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-normal tracking-[-0.02em] text-[#141413] dark:text-[#F4F3EE]">
          This page isn&apos;t here.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A6A29A]">
          Return to the home page, upload an existing resume, or open the blank
          editor.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/improve"
            className="inline-flex items-center gap-2 rounded-md bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#FAF9F6] hover:bg-[#143225] dark:bg-[#74C69D] dark:text-[#111110]"
          >
            Upload resume
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/build"
            className="rounded-md border border-[#E4E1D9] px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#F2F0EB] dark:border-[#2C2B27] dark:text-[#F4F3EE] dark:hover:bg-[#181816]"
          >
            Open editor
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
