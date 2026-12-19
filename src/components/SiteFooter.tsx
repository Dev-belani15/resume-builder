import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-slate-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-700 text-white">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold tracking-tight">
                Resume Builder
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Free, single-column ATS-safe resume builder and AI completor. No
              accounts, no watermarks, no database.
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <ShieldCheck
                className="h-3.5 w-3.5 text-blue-700"
                aria-hidden="true"
              />
              Files parsed in your browser · Identity masked before AI
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Tools
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link href="/improve" className="hover:text-blue-700">
                    I have a resume
                  </Link>
                </li>
                <li>
                  <Link href="/build" className="hover:text-blue-700">
                    Start from zero
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Trust
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>
                  <Link href="/privacy" className="hover:text-blue-700">
                    Privacy architecture
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-blue-700">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                Export
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li>Free PDF (print CSS)</li>
                <li>Free DOCX (browser)</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 text-xs text-slate-500">
          Built with single-column ATS-safe templates. Your draft stays in your
          browser&apos;s local storage until you clear it.
        </div>
      </div>
    </footer>
  );
}
