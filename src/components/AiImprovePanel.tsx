"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  collectBullets,
  isResumeEmpty,
  resumeToPlainText,
  type BulletReference,
  type ResumeData,
} from "@/lib/resume";
import {
  findInventedNumbers,
  hasUnresolvedPlaceholders,
  maskText,
  restoreText,
} from "@/lib/mask";
import type { ImproveApiResponse, TaskType } from "@/lib/ai-types";

interface BulletSuggestion {
  key: string;
  ref: BulletReference | null;
  original: string;
  improved: string;
  reason: string;
  status: "pending" | "accepted" | "rejected";
  blockedReason: string | null;
}

interface ReviewState {
  score: number;
  scoreReasons: string[];
  missingSections: string[];
  suggestedSkills: string[];
  summary: {
    original: string;
    improved: string;
    status: "pending" | "accepted" | "rejected";
    blockedReason: string | null;
  } | null;
  bullets: BulletSuggestion[];
  provider: "groq" | "gemini";
  maskedCounts: { names: number; emails: number; phones: number; links: number };
}

interface AiImprovePanelProps {
  resume: ResumeData;
  taskType?: TaskType;
  onAcceptSummary: (newSummary: string) => void;
  onAcceptBullet: (ref: BulletReference, newText: string) => void;
  onAddSuggestedSkill?: (skill: string) => void;
}

function getScoreTone(score: number): {
  text: string;
  stroke: string;
  track: string;
  bg: string;
  label: string;
} {
  if (score >= 80) {
    return {
      text: "text-emerald-700",
      stroke: "#059669",
      track: "#d1fae5",
      bg: "bg-emerald-50/70 border-emerald-200",
      label: "Strong",
    };
  }
  if (score >= 60) {
    return {
      text: "text-blue-700",
      stroke: "#1d4ed8",
      track: "#dbeafe",
      bg: "bg-blue-50/70 border-blue-200",
      label: "Good foundation",
    };
  }
  return {
    text: "text-amber-700",
    stroke: "#d97706",
    track: "#fef3c7",
    bg: "bg-amber-50/70 border-amber-200",
    label: "Needs work",
  };
}

function ScoreRing({
  score,
  stroke,
  track,
  textClass,
}: {
  score: number;
  stroke: string;
  track: string;
  textClass: string;
}) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference;

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 88 88"
        className="h-24 w-24 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth="8"
        />
        <circle
          cx="44"
          cy="44"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-2xl font-bold leading-none tabular-nums ${textClass}`}>
          {score}
        </span>
        <span className="mt-0.5 text-[10px] font-medium text-slate-500">
          / 100
        </span>
      </div>
    </div>
  );
}

export function AiImprovePanel({
  resume,
  taskType = "analyze",
  onAcceptSummary,
  onAcceptBullet,
  onAddSuggestedSkill,
}: AiImprovePanelProps) {
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [review, setReview] = useState<ReviewState | null>(null);
  const [addedSkills, setAddedSkills] = useState<Record<string, boolean>>({});

  const runAnalysis = async () => {
    setError(null);

    if (isResumeEmpty(resume)) {
      setError({
        message: "Add some resume content first before running AI analysis.",
      });
      return;
    }

    const plainText = resumeToPlainText(resume);
    if (plainText.length < 20) {
      setError({
        message: "Your resume is too short to analyze. Add a summary, skills, or experience first.",
      });
      return;
    }

    setLoading(true);
    setProgressText("Masking name, email, phone, and links locally in your browser…");

    try {
      const identity = {
        name: resume.basics.name,
        email: resume.basics.email,
        phone: resume.basics.phone,
        links: resume.basics.links,
      };

      const { maskedText, map, counts } = maskText(plainText, identity);
      const bulletRefs = collectBullets(resume);
      const maskedBullets = bulletRefs.map((b) => ({
        id: b.id,
        text: maskText(b.text, identity).maskedText,
      }));

      setProgressText("Sending anonymized text for AI review (single request)…");

      const response = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maskedText,
          taskType,
          targetRole: targetRole.trim() || undefined,
          bullets: maskedBullets.length > 0 ? maskedBullets : undefined,
        }),
      });

      let body: Partial<ImproveApiResponse> & { error?: string; code?: string };
      try {
        body = (await response.json()) as typeof body;
      } catch {
        throw new Error("Received an unreadable response from the server. Please retry.");
      }

      if (!response.ok) {
        setError({
          message:
            body.error ||
            (response.status === 429
              ? "Rate limit reached. Please wait a few seconds and retry."
              : "AI analysis failed. Please try again. Your resume was not modified."),
          code: body.code,
        });
        return;
      }

      if (typeof body.score !== "number") {
        throw new Error("AI response was missing expected fields. Please retry.");
      }

      setProgressText("Restoring your personal details locally…");

      const restore = (s: string) => restoreText(s, map);

      const rawSummary = (body.improvedSummary ?? "").trim();
      const restoredSummary = rawSummary ? restore(rawSummary) : "";
      let summaryBlocked: string | null = null;
      if (restoredSummary && hasUnresolvedPlaceholders(restoredSummary)) {
        summaryBlocked =
          "Rejected automatically: suggestion contained unresolved or invented placeholders.";
      } else if (restoredSummary && resume.summary.trim()) {
        const invented = findInventedNumbers(resume.summary, restoredSummary);
        if (invented.length > 0) {
          summaryBlocked = `Rejected automatically: introduced new number(s) not in your summary (${invented.join(", ")}).`;
        }
      }

      const refById = new Map(bulletRefs.map((r) => [r.id, r]));
      const refByNormalizedText = new Map(
        bulletRefs.map((r) => [r.text.toLowerCase().trim(), r]),
      );

      const mappedBullets: BulletSuggestion[] = (body.improvedBullets ?? [])
        .map((item, idx): BulletSuggestion | null => {
          const restoredOrig = restore(item.original).trim();
          const restoredImp = restore(item.improved).trim();
          if (!restoredImp || restoredOrig.toLowerCase() === restoredImp.toLowerCase()) {
            return null;
          }

          const matchedRef =
            (item.id ? refById.get(item.id) : undefined) ??
            refByNormalizedText.get(restoredOrig.toLowerCase()) ??
            null;

          let blockedReason: string | null = null;
          if (hasUnresolvedPlaceholders(restoredImp)) {
            blockedReason =
              "Rejected automatically: contained unresolved or invented placeholders.";
          } else {
            const baseline = matchedRef ? matchedRef.text : restoredOrig;
            const invented = findInventedNumbers(baseline, restoredImp);
            if (invented.length > 0) {
              blockedReason = `Rejected automatically: introduced new number(s) not in your original bullet (${invented.join(", ")}).`;
            }
          }

          return {
            key: `${item.id || "bullet"}-${idx}`,
            ref: matchedRef,
            original: matchedRef ? matchedRef.text : restoredOrig,
            improved: restoredImp,
            reason: item.reason ? restore(item.reason) : "",
            status: (blockedReason ? "rejected" : "pending") as BulletSuggestion["status"],
            blockedReason,
          };
        })
        .filter((x): x is BulletSuggestion => x !== null);

      const cleanReasons = (body.scoreReasons ?? [])
        .map(restore)
        .filter((r) => !hasUnresolvedPlaceholders(r));
      const cleanMissing = (body.missingSections ?? [])
        .map(restore)
        .filter((r) => !hasUnresolvedPlaceholders(r));
      const cleanSkills = (body.suggestedSkills ?? [])
        .map(restore)
        .filter((r) => !hasUnresolvedPlaceholders(r));

      const showSummary =
        restoredSummary.length > 0 &&
        restoredSummary.toLowerCase() !== resume.summary.trim().toLowerCase();

      setAddedSkills({});
      setReview({
        score: Math.round(Math.max(0, Math.min(100, body.score))),
        scoreReasons: cleanReasons,
        missingSections: cleanMissing,
        suggestedSkills: cleanSkills,
        summary: showSummary
          ? {
              original: resume.summary.trim(),
              improved: restoredSummary,
              status: summaryBlocked ? "rejected" : "pending",
              blockedReason: summaryBlocked,
            }
          : null,
        bullets: mappedBullets,
        provider: body.provider === "gemini" ? "gemini" : "groq",
        maskedCounts: counts,
      });
    } catch (err) {
      setError({
        message:
          err instanceof Error
            ? err.message
            : "Network error while contacting the AI service. Please check your connection and retry.",
      });
    } finally {
      setLoading(false);
      setProgressText("");
    }
  };

  const handleSummaryDecision = (decision: "accepted" | "rejected") => {
    if (!review?.summary || review.summary.blockedReason) return;
    if (decision === "accepted") {
      onAcceptSummary(review.summary.improved);
    }
    setReview({
      ...review,
      summary: { ...review.summary, status: decision },
    });
  };

  const handleBulletDecision = (
    key: string,
    decision: "accepted" | "rejected",
  ) => {
    if (!review) return;
    const target = review.bullets.find((b) => b.key === key);
    if (!target || target.blockedReason) return;

    if (decision === "accepted" && target.ref) {
      onAcceptBullet(target.ref, target.improved);
    }

    setReview({
      ...review,
      bullets: review.bullets.map((b) =>
        b.key === key ? { ...b, status: decision } : b,
      ),
    });
  };

  const tone = review ? getScoreTone(review.score) : null;
  const totalItems = review
    ? (review.summary ? 1 : 0) + review.bullets.length
    : 0;
  const acceptedCount = review
    ? (review.summary?.status === "accepted" ? 1 : 0) +
      review.bullets.filter((b) => b.status === "accepted").length
    : 0;
  const reviewedCount = review
    ? (review.summary && review.summary.status !== "pending" ? 1 : 0) +
      review.bullets.filter((b) => b.status !== "pending").length
    : 0;

  return (
    <section
      aria-label="AI resume improvement"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Sparkles className="h-4.5 w-4.5 text-blue-700" aria-hidden="true" />
            AI Resume Review
          </h2>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-blue-700"
              aria-hidden="true"
            />
            Name, email, phone, and links are masked locally before any AI call.
          </p>
        </div>

        <button
          type="button"
          onClick={runAnalysis}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          {loading ? "Analyzing…" : review ? "Re-run AI review" : "Improve with AI"}
        </button>
      </div>

      {/* Optional target role */}
      <div className="mt-4">
        <label
          htmlFor="ai-target-role"
          className="block text-xs font-medium text-slate-600"
        >
          Target role (optional — tailors feedback without inventing facts)
        </label>
        <input
          id="ai-target-role"
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="e.g. Frontend Software Engineer"
          className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
        />
      </div>

      {/* Loading state */}
      {loading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800"
        >
          <Loader2
            className="h-4 w-4 shrink-0 animate-spin"
            aria-hidden="true"
          />
          <span>{progressText || "Working on your anonymized resume…"}</span>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div
          role="alert"
          className="mt-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5 text-sm text-red-800">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-medium">Could not complete AI review</p>
              <p className="mt-0.5 text-xs leading-relaxed text-red-700">
                {error.message}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={runAnalysis}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Results panel */}
      {review && tone && !loading && (
        <div className="mt-6 space-y-6 border-t border-slate-200 pt-6">
          {/* Score card with circular gauge */}
          <div className={`rounded-2xl border p-5 ${tone.bg}`}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ScoreRing
                score={review.score}
                stroke={tone.stroke}
                track={tone.track}
                textClass={tone.text}
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    ATS &amp; Clarity Score
                  </p>
                  <span
                    className={`rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ring-black/5 ${tone.text}`}
                  >
                    {tone.label}
                  </span>
                </div>

                {review.scoreReasons.length > 0 && (
                  <ul className="mt-2.5 space-y-1 text-sm text-slate-700">
                    {review.scoreReasons.map((reason, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 font-medium text-slate-700">
                    <ShieldCheck className="h-3 w-3 text-blue-700" aria-hidden="true" />
                    Masked: {review.maskedCounts.names} name ·{" "}
                    {review.maskedCounts.emails} email ·{" "}
                    {review.maskedCounts.phones} phone ·{" "}
                    {review.maskedCounts.links} link
                  </span>
                  <span className="rounded-full bg-white/70 px-2 py-0.5 font-mono text-[10px] text-slate-500">
                    {review.provider}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Missing sections + Suggested skills */}
          {(review.missingSections.length > 0 ||
            review.suggestedSkills.length > 0) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {review.missingSections.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Missing or thin sections
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {review.missingSections.map((section, idx) => (
                      <span
                        key={idx}
                        className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800"
                      >
                        {section}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {review.suggestedSkills.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Suggested skills to consider
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Only add skills you genuinely know.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {review.suggestedSkills.map((skill, idx) => {
                      const alreadyAdded = Boolean(addedSkills[skill]);
                      return onAddSuggestedSkill ? (
                        <button
                          key={idx}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => {
                            onAddSuggestedSkill(skill);
                            setAddedSkills((prev) => ({
                              ...prev,
                              [skill]: true,
                            }));
                          }}
                          className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                            alreadyAdded
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-blue-200 bg-white text-blue-700 hover:bg-blue-50"
                          }`}
                        >
                          {alreadyAdded ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          )}
                          {skill}
                        </button>
                      ) : (
                        <span
                          key={idx}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Review progress header */}
          {totalItems > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">
                Proposed edits ({totalItems})
              </span>
              <span className="tabular-nums">
                {reviewedCount}/{totalItems} reviewed ·{" "}
                <span className="font-medium text-emerald-700">
                  {acceptedCount} accepted
                </span>
              </span>
            </div>
          )}

          {/* Summary before/after */}
          {review.summary && (
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  Suggested summary rewrite
                </h3>
                {review.summary.status === "accepted" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    <Check className="h-3 w-3" aria-hidden="true" /> Accepted
                  </span>
                )}
                {review.summary.status === "rejected" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    <X className="h-3 w-3" aria-hidden="true" /> Rejected
                  </span>
                )}
              </div>

              {review.summary.blockedReason ? (
                <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  {review.summary.blockedReason}
                </p>
              ) : (
                <>
                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        Before
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 line-through decoration-slate-400/70">
                        {review.summary.original || "(Empty summary)"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                        After (suggested)
                      </p>
                      <p className="mt-1 text-xs font-medium leading-relaxed text-slate-900">
                        {review.summary.improved}
                      </p>
                    </div>
                  </div>

                  {review.summary.status === "pending" && (
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSummaryDecision("accepted")}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Accept summary
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSummaryDecision("rejected")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Reject
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Bullet rewrites before/after */}
          {review.bullets.length > 0 && (
            <div className="space-y-3">
              {review.bullets.map((item) => (
                <div
                  key={item.key}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-600">
                      {item.ref ? item.ref.entryLabel : "Bullet suggestion"}
                    </span>
                    {item.status === "accepted" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        <Check className="h-3 w-3" aria-hidden="true" /> Accepted
                      </span>
                    )}
                    {item.status === "rejected" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        <X className="h-3 w-3" aria-hidden="true" /> Rejected
                      </span>
                    )}
                  </div>

                  {item.blockedReason ? (
                    <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      {item.blockedReason}
                    </p>
                  ) : (
                    <>
                      <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            Before
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600 line-through decoration-slate-400/70">
                            {item.original}
                          </p>
                        </div>
                        <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                            After (suggested)
                          </p>
                          <p className="mt-1 text-xs font-medium leading-relaxed text-slate-900">
                            {item.improved}
                          </p>
                        </div>
                      </div>

                      {item.reason && (
                        <p className="mt-2 text-xs text-slate-500">
                          Why: {item.reason}
                        </p>
                      )}

                      {item.status === "pending" && (
                        <div className="mt-3 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={!item.ref}
                            onClick={() =>
                              handleBulletDecision(item.key, "accepted")
                            }
                            title={
                              !item.ref
                                ? "Could not match this bullet back to an editable entry."
                                : undefined
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Accept change
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleBulletDecision(item.key, "rejected")
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            Reject
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {!review.summary && review.bullets.length === 0 && (
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              No text rewrites were suggested — your existing phrasing looks
              clean based on the current content.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
