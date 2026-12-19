"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ClipboardPaste,
  FileText,
  FileUp,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ResumeForm } from "@/components/ResumeForm";
import { AiImprovePanel } from "@/components/AiImprovePanel";
import { parseResumeFile } from "@/lib/parse-resume";
import { parseResumeText } from "@/lib/resume-text-parser";
import {
  createId,
  type BulletReference,
  type ResumeData,
} from "@/lib/resume";
import { saveDraft } from "@/lib/storage";

type InputMode = "upload" | "paste";

export default function ImprovePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<InputMode>("upload");
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [sourceSummary, setSourceSummary] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [resume, setResume] = useState<ResumeData | null>(null);

  const handleFile = async (file: File) => {
    setParseError(null);
    setParsing(true);
    try {
      const result = await parseResumeFile(file);
      setResume(result.resumeData);
      setSourceSummary(
        result.fileType === "pdf"
          ? `Parsed "${file.name}" (${result.pageCount ?? 1} page${(result.pageCount ?? 1) === 1 ? "" : "s"}) locally in your browser.`
          : `Parsed "${file.name}" (DOCX) locally in your browser.`,
      );
    } catch (err) {
      setParseError(
        err instanceof Error
          ? err.message
          : "Could not parse this file. Please try pasting your resume text instead.",
      );
    } finally {
      setParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const handlePasteParse = () => {
    setParseError(null);
    const trimmed = pastedText.trim();
    if (trimmed.length < 20) {
      setParseError(
        "Please paste at least a few lines of your resume text so we can parse sections accurately.",
      );
      return;
    }
    const parsed = parseResumeText(trimmed);
    setResume(parsed);
    setSourceSummary("Parsed pasted resume text locally in your browser.");
  };

  const handleUseResume = () => {
    if (!resume) return;
    saveDraft(resume);
    router.push("/build");
  };

  const handleStartOver = () => {
    setResume(null);
    setSourceSummary(null);
    setParseError(null);
  };

  const handleAcceptSummary = (newSummary: string) => {
    setResume((prev) => (prev ? { ...prev, summary: newSummary } : prev));
  };

  const handleAcceptBullet = (ref: BulletReference, newText: string) => {
    setResume((prev) => {
      if (!prev) return prev;
      if (ref.section === "experience") {
        return {
          ...prev,
          experience: prev.experience.map((exp) =>
            exp.id === ref.entryId
              ? {
                  ...exp,
                  bullets: exp.bullets.map((b, i) =>
                    i === ref.bulletIndex ? newText : b,
                  ),
                }
              : exp,
          ),
        };
      }
      return {
        ...prev,
        projects: prev.projects.map((proj) =>
          proj.id === ref.entryId
            ? {
                ...proj,
                bullets: proj.bullets.map((b, i) =>
                  i === ref.bulletIndex ? newText : b,
                ),
              }
            : proj,
        ),
      };
    });
  };

  const handleAddSuggestedSkill = (skill: string) => {
    setResume((prev) => {
      if (!prev) return prev;
      if (prev.skills.length === 0) {
        return {
          ...prev,
          skills: [
            { id: createId("skill"), category: "Skills", items: [skill] },
          ],
        };
      }
      const first = prev.skills[0];
      const exists = first.items.some(
        (i) => i.trim().toLowerCase() === skill.trim().toLowerCase(),
      );
      if (exists) return prev;
      return {
        ...prev,
        skills: prev.skills.map((group, idx) =>
          idx === 0
            ? {
                ...group,
                items: [...group.items.filter((x) => x.trim()), skill],
              }
            : group,
        ),
      };
    });
  };

  const activeStep = resume ? 2 : 1;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Upload + Improve
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Improve your existing resume
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-blue-700"
                aria-hidden="true"
              />
              Your PDF or DOCX file is parsed completely inside your browser —
              never uploaded to any server.
            </p>
          </div>

          {resume && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartOver}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Upload another
              </button>
              <button
                type="button"
                onClick={handleUseResume}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-blue-800"
              >
                Use this resume
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* 3-Step Flow Indicator */}
        <ol className="mt-7 grid grid-cols-3 gap-2 text-xs">
          {[
            { num: 1, label: "Upload or paste" },
            { num: 2, label: "Review & AI improve" },
            { num: 3, label: "Export PDF / DOCX" },
          ].map((s) => {
            const isDone = activeStep > s.num;
            const isCurrent = activeStep === s.num;
            return (
              <li
                key={s.num}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 ${
                  isCurrent
                    ? "border-blue-300 bg-blue-50/80 text-blue-800"
                    : isDone
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-500"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                    isCurrent
                      ? "bg-blue-700 text-white"
                      : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isDone ? <Check className="h-3 w-3" aria-hidden="true" /> : s.num}
                </span>
                <span className="truncate font-medium">{s.label}</span>
              </li>
            );
          })}
        </ol>

        {/* Upload / Paste step */}
        {!resume && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div
              role="tablist"
              aria-label="Resume input method"
              className="flex border-b border-slate-200"
            >
              <button
                role="tab"
                type="button"
                id="tab-upload"
                aria-selected={mode === "upload"}
                onClick={() => {
                  setMode("upload");
                  setParseError(null);
                }}
                className="ui-tab inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                Upload PDF / DOCX
              </button>
              <button
                role="tab"
                type="button"
                id="tab-paste"
                aria-selected={mode === "paste"}
                onClick={() => {
                  setMode("paste");
                  setParseError(null);
                }}
                className="ui-tab inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                Paste text
              </button>
            </div>

            {mode === "upload" ? (
              <div
                role="tabpanel"
                aria-labelledby="tab-upload"
                className="mt-6"
              >
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => !parsing && fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !parsing) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  aria-label="Drop a PDF or DOCX resume file here or click to choose a file"
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all ${
                    dragging
                      ? "border-blue-700 bg-blue-50 scale-[1.005]"
                      : "border-slate-300 bg-slate-50/70 hover:border-blue-600 hover:bg-blue-50/40"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleFile(file);
                    }}
                  />

                  {parsing ? (
                    <>
                      <Loader2
                        className="h-10 w-10 animate-spin text-blue-700"
                        aria-hidden="true"
                      />
                      <p className="mt-4 text-sm font-semibold text-slate-900">
                        Parsing your file locally in the browser…
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Nothing is being uploaded to any server.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700 shadow-xs">
                        <Upload className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-base font-semibold text-slate-900">
                        Drag and drop your resume here
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        or{" "}
                        <span className="font-semibold text-blue-700 underline-offset-2 hover:underline">
                          browse files
                        </span>{" "}
                        from your device
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-medium text-slate-600">
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5">
                          Text-based PDF
                        </span>
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5">
                          DOCX
                        </span>
                        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5">
                          Max 5 MB
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-emerald-700">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          Parsed locally
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div
                role="tabpanel"
                aria-labelledby="tab-paste"
                className="mt-6"
              >
                <label
                  htmlFor="paste-resume"
                  className="block text-sm font-medium text-slate-900"
                >
                  Paste your plain-text resume
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  Useful if your PDF is scanned/image-only or you want to copy
                  straight from Google Docs or Notion.
                </p>
                <textarea
                  id="paste-resume"
                  rows={11}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`Jane Doe\nSoftware Engineer\njane@example.com | (555) 123-4567 | github.com/janedoe\n\nSUMMARY\n...\n\nEXPERIENCE\n...`}
                  className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                />
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handlePasteParse}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-blue-800"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    Parse text into sections
                  </button>
                </div>
              </div>
            )}

            {parseError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                  aria-hidden="true"
                />
                <div className="flex-1">
                  <p className="font-medium">Could not extract resume text</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-red-700">
                    {parseError}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Review + AI Improve step */}
        {resume && (
          <div className="mt-6 space-y-6">
            {sourceSummary && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800">
                <span className="font-medium">{sourceSummary}</span>
                <span className="text-xs text-emerald-700">
                  Review and fix any parsing mistakes below before exporting.
                </span>
              </div>
            )}

            <AiImprovePanel
              resume={resume}
              taskType="analyze"
              onAcceptSummary={handleAcceptSummary}
              onAcceptBullet={handleAcceptBullet}
              onAddSuggestedSkill={handleAddSuggestedSkill}
            />

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">
                  Editable parsed sections
                </h2>
                <button
                  type="button"
                  onClick={handleUseResume}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  Use this resume in builder
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <ResumeForm
                data={resume}
                onChange={setResume}
                showGitHubImport
              />
            </div>

            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row">
              <p className="text-sm text-slate-600">
                Ready to switch templates and export free PDF / DOCX with no
                watermark?
              </p>
              <button
                type="button"
                onClick={handleUseResume}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-blue-800"
              >
                Use this resume
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
