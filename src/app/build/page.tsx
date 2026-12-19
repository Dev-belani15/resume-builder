"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getSectionStatus, ResumeForm } from "@/components/ResumeForm";
import { ResumePreview } from "@/components/ResumePreview";
import { AiImprovePanel } from "@/components/AiImprovePanel";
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
import {
  generateResumeDocx,
  getResumeFilename,
  triggerBlobDownload,
} from "@/lib/docx-export";

export default function BuildPage() {
  const [resume, setResume] = useState<ResumeData>(() => createEmptyResume());
  const [template, setTemplate] = useState<TemplateId>("clean");
  const [hydrated, setHydrated] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(false);
  const [mobilePane, setMobilePane] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    const existing = loadDraft();
    if (existing) {
      setResume(existing);
    }
    setTemplate(loadTemplate());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (saveDraft(resume)) {
      setSavedNotice(true);
      const timer = setTimeout(() => setSavedNotice(false), 1200);
      return () => clearTimeout(timer);
    }
  }, [resume, hydrated]);

  const handleTemplateChange = (next: TemplateId) => {
    setTemplate(next);
    saveTemplate(next);
  };

  const handleLoadSample = () => {
    setResume(createSampleResume());
    setExportError(null);
  };

  const handleClear = () => {
    clearDraft();
    setResume(createEmptyResume());
    setExportError(null);
  };

  const handlePrintPdf = () => {
    setExportError(null);
    if (isResumeEmpty(resume)) {
      setExportError("Add some resume content first before exporting to PDF.");
      return;
    }
    window.print();
  };

  const handleDownloadDocx = async () => {
    setExportError(null);
    if (isResumeEmpty(resume)) {
      setExportError("Add some resume content first before exporting to DOCX.");
      return;
    }
    setExportingDocx(true);
    try {
      const blob = await generateResumeDocx(resume, template);
      triggerBlobDownload(blob, getResumeFilename(resume, "docx"));
    } catch {
      setExportError(
        "Could not generate the DOCX file in your browser. Please try again.",
      );
    } finally {
      setExportingDocx(false);
    }
  };

  const handleAcceptSummary = (newSummary: string) => {
    setResume((prev) => ({ ...prev, summary: newSummary }));
  };

  const handleAcceptBullet = (ref: BulletReference, newText: string) => {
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
      <div className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1480px] flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Resume Builder
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {hydrated ? (
                  <>
                    <CheckCircle2
                      className="h-3 w-3 text-emerald-600"
                      aria-hidden="true"
                    />
                    {savedNotice ? "Draft saved" : "Saved locally"}
                  </>
                ) : (
                  "Loading draft…"
                )}
              </span>
            </div>

            {/* Completeness meter */}
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-medium text-slate-700 tabular-nums">
                {completedCount}/{totalSections} sections
              </span>
              <span className="hidden sm:inline">
                · Single-column ATS-safe · Free watermark-free export
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Template Switcher */}
            <div
              role="group"
              aria-label="Resume template"
              className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5"
            >
              <button
                type="button"
                onClick={() => handleTemplateChange("clean")}
                aria-pressed={template === "clean"}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  template === "clean"
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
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
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                2-Page Detailed
              </button>
            </div>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Load sample
            </button>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Download PDF
            </button>

            <button
              type="button"
              onClick={handleDownloadDocx}
              disabled={exportingDocx}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {exportingDocx ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Download DOCX
            </button>
          </div>
        </div>

        {/* Mobile pane switcher */}
        <div
          role="tablist"
          aria-label="Builder view"
          className="flex border-t border-slate-200 px-4 lg:hidden"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mobilePane === "edit"}
            onClick={() => setMobilePane("edit")}
            className="ui-tab inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-slate-600"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" />
            Edit Form
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mobilePane === "preview"}
            onClick={() => setMobilePane("preview")}
            className="ui-tab inline-flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-slate-600"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Live Preview
          </button>
        </div>

        {exportError && (
          <div className="mx-auto max-w-[1480px] px-4 pb-3 pt-2 sm:px-6 lg:px-8">
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700"
            >
              {exportError}
            </p>
          </div>
        )}
      </div>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Form Column */}
          <div
            className={`no-print space-y-5 lg:col-span-6 ${
              mobilePane === "preview" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3">
              <div className="text-xs text-slate-700">
                <span className="font-semibold text-slate-900">
                  Want AI feedback?
                </span>{" "}
                Mask identity locally and review suggestions before accepting.
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/improve"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50"
                >
                  <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload file
                </Link>
                <button
                  type="button"
                  onClick={() => setShowAi((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-blue-800"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {showAi ? "Hide AI review" : "AI Review"}
                </button>
              </div>
            </div>

            {showAi && (
              <AiImprovePanel
                resume={resume}
                taskType="build"
                onAcceptSummary={handleAcceptSummary}
                onAcceptBullet={handleAcceptBullet}
                onAddSuggestedSkill={handleAddSuggestedSkill}
              />
            )}

            <ResumeForm data={resume} onChange={setResume} showGitHubImport />
          </div>

          {/* Live Preview Drafting Desk Column */}
          <div
            className={`print-only-container lg:sticky lg:top-20 lg:col-span-6 ${
              mobilePane === "edit" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="no-print mb-2.5 flex items-center justify-between text-xs text-slate-500">
              <span className="font-medium text-slate-700">
                Live Preview —{" "}
                {template === "clean"
                  ? "1-Page Clean (ATS-safe)"
                  : "2-Page Detailed (ATS-safe)"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Free, no watermark
              </span>
            </div>
            <div className="preview-desk print-only-container rounded-2xl border border-slate-200/90 p-4 sm:p-6 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
              <ResumePreview data={resume} template={template} />
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
