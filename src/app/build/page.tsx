"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileUp,
  Loader2,
  PenLine,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSectionStatus, ResumeForm } from "@/components/ResumeForm";
import { ResumePreview } from "@/components/ResumePreview";
import { AiImprovePanel } from "@/components/AiImprovePanel";
import { BuilderSkeleton } from "@/components/Skeletons";
import { useToast } from "@/components/ToastProvider";
import { captureError } from "@/lib/error-tracking";
import { getFeatureFlags } from "@/lib/feature-flags";
import {
  createEmptyResume,
  createId,
  createSampleResume,
  isResumeEmpty,
  type BulletReference,
  type ResumeData,
  type TemplateId,
} from "@/lib/resume";
import {
  clearDraft,
  loadDraft,
  loadTemplate,
  saveDraft,
  saveTemplate,
} from "@/lib/storage";

const MAX_UNDO_STEPS = 25;

export default function BuildPage() {
  const { toast } = useToast();
  const flags = getFeatureFlags();

  const [resume, setResume] = useState<ResumeData>(() => createEmptyResume());
  const [history, setHistory] = useState<ResumeData[]>([]);
  const [template, setTemplate] = useState<TemplateId>("clean");
  const [hydrated, setHydrated] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(false);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");
  const lastTypingSnapshotAt = useRef(0);

  useEffect(() => {
    const existing = loadDraft();
    if (existing) {
      setResume(existing);
    }
    const savedTpl = loadTemplate();
    setTemplate(
      savedTpl === "detailed" && !flags.detailedTemplate ? "clean" : savedTpl,
    );
    setHydrated(true);
  }, [flags.detailedTemplate]);

  useEffect(() => {
    if (!hydrated) return;
    const saved = saveDraft(resume);
    setSaveFailed(!saved);
    if (saved) {
      setSavedNotice(true);
      const timer = setTimeout(() => setSavedNotice(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [resume, hydrated]);

  const pushHistory = useCallback((snapshot: ResumeData) => {
    setHistory((prev) => [...prev.slice(-(MAX_UNDO_STEPS - 1)), snapshot]);
  }, []);

  const handleResumeChange = useCallback(
    (next: ResumeData, label?: string) => {
      const now = Date.now();
      // Always snapshot discrete actions; throttle continuous typing to 1 snapshot / 1.5s
      if (label || now - lastTypingSnapshotAt.current > 1500) {
        pushHistory(resume);
        lastTypingSnapshotAt.current = label ? 0 : now;
      }
      setResume(next);
    },
    [pushHistory, resume],
  );

  const handleUndo = useCallback(() => {
    if (!history.length) return;
    setResume(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    toast({ variant: "info", message: "Last change undone." });
  }, [history, toast]);

  // Global Ctrl+Z / Cmd+Z undo shortcut when not typing inside a text field
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (history.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [history.length, handleUndo]);

  const handleTemplateChange = (next: TemplateId) => {
    setTemplate(next);
    saveTemplate(next);
    toast({
      variant: "info",
      message:
        next === "clean"
          ? "Switched to 1-Page Clean template."
          : "Switched to 2-Page Detailed template.",
    });
  };

  const handleLoadSample = () => {
    const prev = resume;
    pushHistory(prev);
    setResume(createSampleResume());
    setExportError(null);
    toast({
      variant: "success",
      message: "Sample resume loaded.",
    });
  };

  const handleClear = () => {
    if (isResumeEmpty(resume)) return;
    const prev = resume;
    pushHistory(prev);
    clearDraft();
    setResume(createEmptyResume());
    setExportError(null);
    toast({
      variant: "info",
      message: "Draft cleared from this browser.",
    });
  };

  const handlePrintPdf = () => {
    setExportError(null);
    if (isResumeEmpty(resume)) {
      setExportError("Add some resume content first before exporting to PDF.");
      toast({ variant: "error", message: "Add content before exporting PDF." });
      return;
    }
    window.print();
  };

  // Dynamic import keeps the heavy `docx` library out of the initial /build page bundle
  const handleDownloadDocx = async () => {
    setExportError(null);
    if (isResumeEmpty(resume)) {
      setExportError("Add some resume content first before exporting to DOCX.");
      toast({ variant: "error", message: "Add content before exporting DOCX." });
      return;
    }
    setExportingDocx(true);
    try {
      const { generateResumeDocx, getResumeFilename, triggerBlobDownload } =
        await import("@/lib/docx-export");
      const blob = await generateResumeDocx(resume, template);
      const filename = getResumeFilename(resume, "docx");
      triggerBlobDownload(blob, filename);
      toast({ variant: "success", message: `Downloaded ${filename}.` });
    } catch (err) {
      captureError(err, { area: "export", action: "docx" });
      setExportError(
        "Could not generate the DOCX file in your browser. Please try again.",
      );
      toast({ variant: "error", message: "DOCX export failed." });
    } finally {
      setExportingDocx(false);
    }
  };

  const handleAcceptSummary = (newSummary: string) => {
    pushHistory(resume);
    setResume((prev) => ({ ...prev, summary: newSummary }));
  };

  const handleAcceptBullet = (ref: BulletReference, newText: string) => {
    pushHistory(resume);
    setResume((prev) => {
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
    pushHistory(resume);
    setResume((prev) => {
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

  const sectionStatuses = getSectionStatus(resume);
  const completedCount = sectionStatuses.filter((s) => s.done).length;
  const totalSections = sectionStatuses.length;
  const pct = Math.round((completedCount / totalSections) * 100);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* Builder Toolbar */}
      <div className="no-print border-b border-[#E4E1D9] bg-white dark:border-[#2C2B27] dark:bg-[#111110]">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl font-medium tracking-[-0.02em] text-[#141413] dark:text-white">
                Resume Builder
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFECE6] px-2.5 py-0.5 text-xs font-medium text-[#57534E] dark:bg-[#1F1F1C] dark:text-[#C9C6BE]">
                {hydrated ? (
                  <>
                    {!saveFailed && <CheckCircle2
                      className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />}
                    {saveFailed ? "Draft could not be saved" : savedNotice ? "Draft saved" : "Saved locally"}
                  </>
                ) : (
                  "Loading draft…"
                )}
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#6B665F] dark:text-[#8A847A]">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#E4E1D9] dark:bg-[#1F1F1C]">
                <div
                  className="h-full rounded-full bg-[#1B4332] dark:bg-[#74C69D] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-medium text-[#3F3D39] tabular-nums dark:text-[#C9C6BE]">
                {completedCount}/{totalSections} sections
              </span>
              <span className="hidden sm:inline">
                · Single-column ATS-safe · Free watermark-free export
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Template Switcher */}
            {flags.detailedTemplate && (
              <div
                role="group"
                aria-label="Resume template"
                className="inline-flex rounded-lg border border-[#E4E1D9] bg-[#EFECE6] p-0.5 dark:border-[#3A3832] dark:bg-[#141413]"
              >
                <button
                  type="button"
                  onClick={() => handleTemplateChange("clean")}
                  aria-pressed={template === "clean"}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    template === "clean"
                      ? "bg-white text-[#1B4332] dark:text-[#74C69D] shadow-xs dark:bg-[#1F1F1C] "
                      : "text-[#57534E] hover:text-[#141413] dark:text-[#8A847A] dark:hover:text-white"
                  }`}
                >
                  1-Page Clean
                </button>
                <button
                  type="button"
                  onClick={() => handleTemplateChange("detailed")}
                  aria-pressed={template === "detailed"}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    template === "detailed"
                      ? "bg-white text-[#1B4332] dark:text-[#74C69D] shadow-xs dark:bg-[#1F1F1C] "
                      : "text-[#57534E] hover:text-[#141413] dark:text-[#8A847A] dark:hover:text-white"
                  }`}
                >
                  2-Page Detailed
                </button>
              </div>
            )}

            {/* Undo button */}
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              title="Undo last change (Ctrl+Z)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3D39] hover:bg-[#F2F0EB] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A3832] dark:bg-[#141413] dark:text-[#E5E3DC] dark:hover:bg-[#262522]"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              Undo
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3D39] hover:bg-[#F2F0EB] dark:border-[#3A3832] dark:bg-[#141413] dark:text-[#E5E3DC] dark:hover:bg-[#262522]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Load sample
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={isResumeEmpty(resume)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-white px-3 py-1.5 text-xs font-medium text-[#3F3D39] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A3832] dark:bg-[#141413] dark:text-[#E5E3DC] dark:hover:border-red-800 dark:hover:bg-red-950/50 dark:hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#262522] dark:bg-[#EFECE6] dark:text-[#141413] dark:hover:bg-white"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </button>

            {flags.docxExport && (
              <button
                type="button"
                onClick={handleDownloadDocx}
                disabled={exportingDocx}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#143225] dark:hover:bg-[#95D5B2] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {exportingDocx ? (
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Download DOCX
              </button>
            )}
          </div>
        </div>

        {exportError && (
          <div className="mx-auto max-w-[1480px] px-4 pb-3 pt-2 sm:px-6 lg:px-8">
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
            >
              {exportError}
            </p>
          </div>
        )}
      </div>

      {/* Mobile pane switcher */}
        <div
          role="tablist"
          aria-label="Builder view"
          className="no-print sticky top-15 z-30 flex border-b bg-white dark:bg-[#141413] border-[#E4E1D9] px-4 dark:border-[#2C2B27] lg:hidden"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mobilePane === "edit"}
            onClick={() => setMobilePane("edit")}
            className="ui-tab inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-[#57534E] dark:text-[#C9C6BE]"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            Edit resume
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mobilePane === "preview"}
            onClick={() => setMobilePane("preview")}
            className="ui-tab inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-[#57534E] dark:text-[#C9C6BE]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview
          </button>
        </div>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {!hydrated ? (
          <BuilderSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Form Column */}
            <div
              className={`no-print min-w-0 space-y-5 lg:col-span-6 ${
                mobilePane === "preview" ? "hidden lg:block" : "block"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCE5DF] bg-[#F2F0EB]/80 px-4 py-3 dark:border-[#2C2B27] dark:bg-[#14261D]/70">
                <div className="text-xs text-[#3F3D39] dark:text-[#C9C6BE]">
                  <span className="font-semibold text-[#141413] dark:text-white">
                    Want AI feedback?
                  </span>{" "}
                  Mask identity locally and review suggestions before accepting.
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href="/improve"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5DF] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1B4332] dark:text-[#74C69D] hover:bg-[#EEF4F0] dark:border-[#2C2B27] dark:bg-[#141413]  dark:hover:bg-[#1B3327]"
                  >
                    <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Upload file
                  </Link>
                  {flags.aiReview && (
                    <button
                      type="button"
                      onClick={() => setShowAi((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-[#143225] dark:hover:bg-[#95D5B2]"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      {showAi ? "Hide AI review" : "AI Review"}
                    </button>
                  )}
                </div>
              </div>

              {showAi && flags.aiReview && (
                <AiImprovePanel
                  resume={resume}
                  taskType="build"
                  onAcceptSummary={handleAcceptSummary}
                  onAcceptBullet={handleAcceptBullet}
                  onAddSuggestedSkill={handleAddSuggestedSkill}
                />
              )}

              <ResumeForm
                data={resume}
                onChange={handleResumeChange}
                showGitHubImport
              />
            </div>

            {/* Live Preview Drafting Desk Column */}
            <div
              className={`print-only-container min-w-0 lg:sticky lg:top-20 lg:col-span-6 ${
                mobilePane === "edit" ? "hidden lg:block" : "block"
              }`}
            >
              <div className="no-print mb-2.5 flex items-center justify-between text-xs text-[#6B665F] dark:text-[#8A847A]">
                <span className="font-medium text-[#3F3D39] dark:text-[#C9C6BE]">
                  Live Preview —{" "}
                  {template === "clean"
                    ? "1-Page Clean (ATS-safe)"
                    : "2-Page Detailed (ATS-safe)"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Paper preview · Free export
                </span>
              </div>
              <div className="preview-desk print-only-container rounded-lg border border-[#E4E1D9] p-4 dark:border-[#2C2B27] sm:p-6 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
                <ResumePreview data={resume} template={template} />
              </div>
            </div>
          </div>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
