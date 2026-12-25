"use client";

import { useCallback, useRef, useState } from "react";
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
  Undo2,
  Upload,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ResumeForm } from "@/components/ResumeForm";
import { AiImprovePanel } from "@/components/AiImprovePanel";
import { useToast } from "@/components/ToastProvider";
import { parseResumeFile } from "@/lib/parse-resume";
import { parseResumeText } from "@/lib/resume-text-parser";
import { captureError } from "@/lib/error-tracking";
import { getFeatureFlags } from "@/lib/feature-flags";
import {
  createId,
  type BulletReference,
  type ResumeData,
} from "@/lib/resume";
import { saveDraft } from "@/lib/storage";

type InputMode = "upload" | "paste";

export default function ImprovePage() {
  const router = useRouter();
  const { toast } = useToast();
  const flags = getFeatureFlags();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastSnapshotAt = useRef(0);

  const [mode, setMode] = useState<InputMode>("upload");
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [sourceSummary, setSourceSummary] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [history, setHistory] = useState<ResumeData[]>([]);

  const pushHistory = useCallback((snapshot: ResumeData) => {
    setHistory((prev) => [...prev.slice(-19), snapshot]);
  }, []);

  const handleResumeChange = useCallback(
    (next: ResumeData, label?: string) => {
      if (resume) {
        const now = Date.now();
        if (label || now - lastSnapshotAt.current > 1500) {
          pushHistory(resume);
          lastSnapshotAt.current = label ? 0 : now;
        }
      }
      setResume(next);
    },
    [pushHistory, resume],
  );

  const handleUndo = () => {
    if (!history.length) return;
    setResume(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    toast({ variant: "info", message: "Last change undone." });
  };

  const handleFile = async (file: File) => {
    setParseError(null);
    setParsing(true);
    try {
      const result = await parseResumeFile(file);
      setResume(result.resumeData);
      setHistory([]);
      setSourceSummary(
        result.fileType === "pdf"
          ? `Parsed "${file.name}" (${result.pageCount ?? 1} page${(result.pageCount ?? 1) === 1 ? "" : "s"}) locally in your browser.`
          : `Parsed "${file.name}" (DOCX) locally in your browser.`,
      );
      toast({
        variant: "success",
        message: `Parsed ${file.name} locally.`,
      });
    } catch (err) {
      captureError(err, { area: "parse-resume", action: "file-upload" });
      setParseError(
        err instanceof Error
          ? err.message
          : "Could not parse this file. Please try pasting your resume text instead.",
      );
      toast({ variant: "error", message: "Could not read that file." });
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
    setHistory([]);
    setSourceSummary("Parsed pasted resume text locally in your browser.");
    toast({ variant: "success", message: "Text parsed into sections." });
  };

  const handleUseResume = () => {
    if (!resume) return;
    if (!saveDraft(resume)) {
      toast({ variant: "error", message: "Could not save this draft. Allow browser storage and try again." });
      return;
    }
    toast({ variant: "success", message: "Loaded into the builder." });
    router.push("/build");
  };

  const handleStartOver = () => {
    setResume(null);
    setHistory([]);
    setSourceSummary(null);
    setParseError(null);
  };

  const handleAcceptSummary = (newSummary: string) => {
    if (!resume) return;
    pushHistory(resume);
    setResume((prev) => {
      if (!prev) return prev;
      return { ...prev, summary: newSummary };
    });
  };

  const handleAcceptBullet = (ref: BulletReference, newText: string) => {
    if (!resume) return;
    pushHistory(resume);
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
    if (!resume) return;
    pushHistory(resume);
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
            <h1 className="font-serif text-3xl font-normal tracking-[-0.02em] text-[#141413] dark:text-white sm:text-4xl">
              Upload and review your resume
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#57534E] dark:text-[#C9C6BE]">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-[#1B4332] dark:text-[#74C69D] "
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
                onClick={handleUndo}
                disabled={history.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-white px-3 py-2 text-sm font-medium text-[#3F3D39] hover:bg-[#F2F0EB] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A3832] dark:bg-[#141413] dark:text-[#E5E3DC] dark:hover:bg-[#262522]"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
                Undo
              </button>
              <button
                type="button"
                onClick={handleStartOver}
                className="rounded-lg border border-[#E4E1D9] bg-white px-3.5 py-2 text-sm font-medium text-[#3F3D39] hover:bg-[#F2F0EB] dark:border-[#3A3832] dark:bg-[#141413] dark:text-[#E5E3DC] dark:hover:bg-[#262522]"
              >
                Upload another
              </button>
              <button
                type="button"
                onClick={handleUseResume}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-[#143225] dark:hover:bg-[#95D5B2]"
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
            { num: 2, label: "Review" },
            { num: 3, label: "Export" },
          ].map((s) => {
            const isDone = activeStep > s.num;
            const isCurrent = activeStep === s.num;
            return (
              <li
                key={s.num}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 ${
                  isCurrent
                    ? "border-[#B9CEC0] bg-[#EEF4F0] text-[#1B4332] dark:border-[#2C2B27] dark:bg-[#14261D] dark:text-[#74C69D]"
                    : isDone
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "border-[#E4E1D9] bg-white text-[#6B665F] dark:border-[#2C2B27] dark:bg-[#141413] dark:text-[#8A847A]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                    isCurrent
                      ? "bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] text-white"
                      : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-[#E4E1D9] text-[#57534E] dark:bg-[#1F1F1C] dark:text-[#8A847A]"
                  }`}
                >
                  {isDone ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    s.num
                  )}
                </span>
                <span className="min-w-0 font-medium">{s.label}</span>
              </li>
            );
          })}
        </ol>

        {/* Upload / Paste step */}
        {!resume && (
          <div className="mt-6 rounded-lg border border-[#E4E1D9] bg-white p-6 shadow-xs dark:border-[#2C2B27] dark:bg-[#141413] sm:p-8">
            <div
              role="tablist"
              aria-label="Resume input method"
              className="flex border-b border-[#E4E1D9] dark:border-[#2C2B27]"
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
                className="ui-tab inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#57534E] transition-colors hover:text-[#141413] dark:text-[#C9C6BE] dark:hover:text-white"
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
                className="ui-tab inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#57534E] transition-colors hover:text-[#141413] dark:text-[#C9C6BE] dark:hover:text-white"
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
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-14 text-center transition-all ${
                    dragging
                      ? "scale-[1.005] border-[#1B4332] bg-[#EEF4F0] dark:border-[#74C69D] dark:bg-[#14261D]"
                      : "border-[#D5D0C5] bg-[#F6F4EF] hover:border-[#1B4332] hover:bg-[#EEF4F0]/40 dark:border-[#3A3832] dark:bg-[#1F1F1C]/80 dark:hover:border-[#74C69D] dark:hover:bg-[#1B3327]/30"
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
                        className="h-10 w-10 animate-spin text-[#1B4332] dark:text-[#74C69D] "
                        aria-hidden="true"
                      />
                      <p className="mt-4 text-sm font-semibold text-[#141413] dark:text-[#F4F3EE]">
                        Parsing your file locally in the browser…
                      </p>
                      <p className="mt-1 text-xs text-[#6B665F] dark:text-[#8A847A]">
                        Nothing is being uploaded to any server.
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#E2EDE6] text-[#1B4332] dark:text-[#74C69D] shadow-xs dark:bg-[#14261D] ">
                        <Upload className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <p className="mt-4 text-base font-semibold text-[#141413] dark:text-[#F4F3EE]">
                        Drag and drop your resume here
                      </p>
                      <p className="mt-1 text-sm text-[#57534E] dark:text-[#8A847A]">
                        or{" "}
                        <span className="font-semibold text-[#1B4332] dark:text-[#74C69D] underline-offset-2 hover:underline ">
                          browse files
                        </span>{" "}
                        from your device
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-medium text-[#57534E] dark:text-[#C9C6BE]">
                        <span className="rounded-full border border-[#E4E1D9] bg-white px-2.5 py-0.5 dark:border-[#3A3832] dark:bg-[#141413]">
                          Text-based PDF
                        </span>
                        <span className="rounded-full border border-[#E4E1D9] bg-white px-2.5 py-0.5 dark:border-[#3A3832] dark:bg-[#141413]">
                          DOCX
                        </span>
                        <span className="rounded-full border border-[#E4E1D9] bg-white px-2.5 py-0.5 dark:border-[#3A3832] dark:bg-[#141413]">
                          Max 5 MB
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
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
                  className="block text-sm font-medium text-[#141413] dark:text-[#F4F3EE]"
                >
                  Paste your plain-text resume
                </label>
                <p className="mt-1 text-xs text-[#6B665F] dark:text-[#8A847A]">
                  Useful if your PDF is scanned/image-only or you want to copy
                  straight from Google Docs or Notion.
                </p>
                <textarea
                  id="paste-resume"
                  rows={11}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`Jane Doe\nSoftware Engineer\njane@example.com | (555) 123-4567 | github.com/janedoe\n\nSUMMARY\n...\n\nEXPERIENCE\n...`}
                  className="mt-3 w-full rounded-xl border border-[#E4E1D9] bg-[#F2F0EB] px-4 py-3 font-mono text-xs leading-relaxed text-[#141413] placeholder:text-[#8A847A] focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#3A3832] dark:bg-[#1F1F1C] dark:text-[#F4F3EE]"
                />
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={handlePasteParse}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-[#143225] dark:hover:bg-[#95D5B2]"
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
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-200"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                  aria-hidden="true"
                />
                <div className="flex-1">
                  <p className="font-medium">Could not extract resume text</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-red-700 dark:text-red-300">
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
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span className="font-medium">{sourceSummary}</span>
                <span className="text-xs text-emerald-700 dark:text-emerald-400">
                  Review and fix any parsing mistakes below before exporting.
                </span>
              </div>
            )}

            {flags.aiReview && (
              <AiImprovePanel
                resume={resume}
                taskType="analyze"
                onAcceptSummary={handleAcceptSummary}
                onAcceptBullet={handleAcceptBullet}
                onAddSuggestedSkill={handleAddSuggestedSkill}
              />
            )}

            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#141413] dark:text-[#F4F3EE]">
                  Editable parsed sections
                </h2>
                <button
                  type="button"
                  onClick={handleUseResume}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#143225] dark:hover:bg-[#95D5B2]"
                >
                  Use this resume in builder
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <ResumeForm
                data={resume}
                onChange={handleResumeChange}
                showGitHubImport
              />
            </div>

            <div className="flex flex-col items-center justify-between gap-3 rounded-lg border border-[#E4E1D9] bg-white p-5 shadow-xs dark:border-[#2C2B27] dark:bg-[#141413] sm:flex-row">
              <p className="text-sm text-[#57534E] dark:text-[#C9C6BE]">
                Ready to switch templates and export free PDF / DOCX with no
                watermark?
              </p>
              <button
                type="button"
                onClick={handleUseResume}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-[#143225] dark:hover:bg-[#95D5B2]"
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
