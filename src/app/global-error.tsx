"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#FAF9F6] px-4 font-sans text-[#141413]">
        <div className="w-full max-w-md border-l-2 border-red-700 bg-white p-8">
          <h1 className="font-serif text-2xl font-medium">
            Unexpected application error
          </h1>
          <p className="mt-2 text-sm text-[#57534E]">
            Please reload. Any saved resume draft remains in your browser&apos;s
            local storage.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 rounded-md bg-[#1B4332] px-4 py-2 text-sm font-medium text-[#FAF9F6] hover:bg-[#143225]"
          >
            Reload app
          </button>
        </div>
      </body>
    </html>
  );
}
