import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-[#E4E1D9] bg-[#FAF9F6] dark:border-[#2C2B27] dark:bg-[#111110]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-baseline">
          <div>
            <Link
              href="/"
              className="inline-flex items-baseline gap-2 text-[#141413] dark:text-[#F4F3EE]"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-[1px] bg-[#1B4332] dark:bg-[#74C69D]"
              />
              <span className="font-serif text-lg font-medium tracking-[-0.02em]">
                Resume Builder
              </span>
            </Link>
            <p className="mt-1.5 text-xs text-[#57534E] dark:text-[#A6A29A]">
              Drafts are saved in this browser.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#57534E] dark:text-[#A6A29A]"
          >
            <Link href="/improve" className="hover:text-[#141413] dark:hover:text-[#F4F3EE]">
              Upload a resume
            </Link>
            <Link href="/build" className="hover:text-[#141413] dark:hover:text-[#F4F3EE]">
              Open editor
            </Link>
            <Link href="/privacy" className="hover:text-[#141413] dark:hover:text-[#F4F3EE]">
              Privacy
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
