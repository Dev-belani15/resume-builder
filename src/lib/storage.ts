import {
  createEmptyResume,
  normalizeResumeData,
  type ResumeData,
  type TemplateId,
} from "./resume";

export const STORAGE_KEYS = {
  draft: "resume-builder:draft:v1",
  template: "resume-builder:template:v1",
} as const;

export function loadDraft(): ResumeData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.draft);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizeResumeData(parsed);
  } catch {
    return null;
  }
}

export function saveDraft(data: ResumeData): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.draft);
  } catch {
    // ignore storage errors
  }
}

export function loadTemplate(): TemplateId {
  if (typeof window === "undefined") return "clean";
  try {
    const value = window.localStorage.getItem(STORAGE_KEYS.template);
    return value === "detailed" ? "detailed" : "clean";
  } catch {
    return "clean";
  }
}

export function saveTemplate(template: TemplateId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.template, template);
  } catch {
    // ignore storage errors
  }
}

export function getInitialDraft(): ResumeData {
  return loadDraft() ?? createEmptyResume();
}
