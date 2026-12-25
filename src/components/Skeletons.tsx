export function BuilderSkeleton() {
  return (
    <div
      aria-label="Loading resume builder"
      aria-busy="true"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-6">
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-6 w-20 animate-pulse rounded-md bg-[#EAE7DF] dark:bg-[#23221E]"
            />
          ))}
        </div>
        <div className="rounded-lg border border-[#E4E1D9] bg-white p-5 dark:border-[#2C2B27] dark:bg-[#181816]">
          <div className="h-4 w-28 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#23221E]" />
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3 w-16 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#23221E]" />
                <div className="h-9 w-full animate-pulse rounded-md bg-[#F2F0EB] dark:bg-[#1F1F1C]" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-[#E4E1D9] bg-white p-5 dark:border-[#2C2B27] dark:bg-[#181816]">
          <div className="h-4 w-24 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#23221E]" />
          <div className="mt-3 h-24 w-full animate-pulse rounded-md bg-[#F2F0EB] dark:bg-[#1F1F1C]" />
        </div>
      </div>

      <div className="hidden lg:col-span-6 lg:block">
        <div className="preview-desk rounded-lg border border-[#E4E1D9] p-6 dark:border-[#2C2B27]">
          <div className="min-h-[520px] border border-[#E4E1D9] bg-white p-8">
            <div className="mx-auto h-6 w-44 animate-pulse rounded bg-[#EAE7DF]" />
            <div className="mx-auto mt-2 h-3.5 w-32 animate-pulse rounded bg-[#F2F0EB]" />
            <div className="mt-8 space-y-3">
              <div className="h-3 w-20 animate-pulse rounded bg-[#DCEAE0]" />
              <div className="h-3 w-full animate-pulse rounded bg-[#F2F0EB]" />
              <div className="h-3 w-5/6 animate-pulse rounded bg-[#F2F0EB]" />
            </div>
            <div className="mt-8 space-y-3">
              <div className="h-3 w-24 animate-pulse rounded bg-[#DCEAE0]" />
              <div className="h-3 w-full animate-pulse rounded bg-[#F2F0EB]" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-[#F2F0EB]" />
              <div className="h-3 w-11/12 animate-pulse rounded bg-[#F2F0EB]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AiReviewSkeleton({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mt-4 space-y-4 border-l-2 border-[#1B4332] bg-[#F2F0EB]/70 p-5 dark:border-[#74C69D] dark:bg-[#1F1F1C]"
    >
      <div className="flex items-center gap-3 text-sm font-medium text-[#141413] dark:text-[#F4F3EE]">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#1B4332] dark:bg-[#74C69D]" />
        <span>{message}</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="h-18 w-18 shrink-0 animate-pulse rounded-full bg-[#E4E1D9] dark:bg-[#2C2B27]" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-1/3 animate-pulse rounded bg-[#E4E1D9] dark:bg-[#2C2B27]" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#23221E]" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#23221E]" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="h-14 animate-pulse rounded-md bg-white/80 dark:bg-[#181816]" />
        <div className="h-14 animate-pulse rounded-md bg-white/80 dark:bg-[#181816]" />
      </div>
    </div>
  );
}

export function RepoListSkeleton() {
  return (
    <div aria-busy="true" className="mt-4 space-y-2">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="flex items-start gap-3 rounded-md border border-[#E4E1D9] bg-white p-3 dark:border-[#2C2B27] dark:bg-[#181816]"
        >
          <div className="mt-1 h-4 w-4 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#2C2B27]" />
          <div className="flex-1 space-y-2">
            <div className="h-3.5 w-36 animate-pulse rounded bg-[#EAE7DF] dark:bg-[#2C2B27]" />
            <div className="h-3 w-4/5 animate-pulse rounded bg-[#F2F0EB] dark:bg-[#1F1F1C]" />
          </div>
        </div>
      ))}
    </div>
  );
}
