import type { ResumeData } from "@/lib/resume";
import { assessResume } from "@/lib/resume-quality";

export function ResumeQualityGuide({ resume }: { resume: ResumeData }) {
  const score = assessResume(resume);
  const parts = [
    { label: "Completeness", value: score.completeness, max: 30 },
    { label: "Clarity", value: score.clarity, max: 30 },
    { label: "Contribution", value: score.evidence, max: 40 },
  ];
  return (
    <section aria-labelledby="quality-heading" className="no-print rounded-xl border border-[#B9CEC0] bg-white p-5 text-[#141413] dark:border-[#42564A] dark:bg-[#181C19] dark:text-white">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="quality-heading" className="font-serif text-2xl">Resume quality</h2>
        <p aria-label={`Resume quality score ${score.total} out of 100`} className="text-2xl font-semibold tabular-nums">{score.total}<span className="text-sm font-normal"> / 100</span></p>
      </div>
      <dl className="my-4 grid gap-3 sm:grid-cols-3">
        {parts.map(part => (
          <div key={part.label} className="text-xs">
            <div className="flex justify-between gap-1"><dt>{part.label}</dt><dd>{part.value}/{part.max}</dd></div>
            <div className="mt-1 h-1 rounded bg-stone-200 dark:bg-stone-700"><div className="h-full rounded bg-[#32694D] dark:bg-[#84CAA3]" style={{ width: `${100 * part.value / part.max}%` }} /></div>
          </div>
        ))}
      </dl>
      <p className="text-sm leading-relaxed"><strong>{score.tip ? "Next edit" : "Ready to proofread"}</strong> · {score.tip?.text ?? "Your draft covers the guide’s checks. Review names, dates, and claims in the preview."}</p>
      {score.tip && <a href={`#${encodeURIComponent(score.tip.target)}`} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4">{score.tip.label}</a>}
      <details className="mt-4 text-xs leading-relaxed">
        <summary className="cursor-pointer">How the score works</summary>
        <p className="mt-2">Completeness gives 10 points each for a name, contact method, and named entry. Clarity checks entry names, concise wording, and action words. Contribution checks for a specific action and signs of an outcome or audience. The last two scores use the strongest examples in each entry and average across entries.</p>
        <p className="mt-1">These English-language writing checks run in your browser. Projects, coursework, and volunteer work count. Numbers are optional.</p>
      </details>
    </section>
  );
}
