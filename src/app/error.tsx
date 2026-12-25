"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { captureError } from "@/lib/error-tracking";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureError(error, {
      area: "route-boundary",
      code: error.digest ?? "RENDER_ERROR",
    });
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 dark:bg-[#111110]">
      <div className="w-full max-w-md border-l-2 border-red-700 bg-white p-8 shadow-xs dark:border-red-500 dark:bg-[#181816]">
        <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-red-700 dark:text-red-400">
          Unexpected error
        </p>
        <h1 className="mt-2 font-serif text-2xl font-medium text-[#141413] dark:text-[#F4F3EE]">
          Something went wrong.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A6A29A]">
          Your saved draft in localStorage was not erased. Try again or return
          to the home page.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-[#57534E] dark:text-[#A6A29A]">
            Ref: {error.digest}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#FAF9F6] hover:bg-[#143225] dark:bg-[#74C69D] dark:text-[#111110]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <Link
            href="/"
            className="rounded-md border border-[#E4E1D9] px-4 py-2 text-sm font-medium text-[#141413] hover:bg-[#F2F0EB] dark:border-[#2C2B27] dark:text-[#F4F3EE] dark:hover:bg-[#1F1F1C]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
