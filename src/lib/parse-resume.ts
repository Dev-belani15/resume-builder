"use client";

import type { ResumeData } from "./resume";
import { parseResumeText } from "./resume-text-parser";

export const MAX_RESUME_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface ParsedFileResult {
  rawText: string;
  resumeData: ResumeData;
  fileType: "pdf" | "docx";
  pageCount?: number;
}

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

export function validateResumeFile(file: File): "pdf" | "docx" {
  const ext = getFileExtension(file.name);
  const mime = (file.type || "").toLowerCase();

  const isPdf = ext === "pdf" || mime === "application/pdf";
  const isDocx =
    ext === "docx" ||
    mime ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  if (ext === "doc") {
    throw new Error(
      "Legacy .doc files are not supported in the browser. Please re-save as .docx or .pdf, or paste your resume text below.",
    );
  }

  if (!isPdf && !isDocx) {
    throw new Error(
      "Unsupported file type. Please upload a .pdf or .docx file (or paste your resume text below).",
    );
  }

  if (file.size === 0) {
    throw new Error("This file appears to be empty. Please choose another file.");
  }

  if (file.size > MAX_RESUME_FILE_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(
      `File is too large (${mb} MB). Maximum supported size is 5 MB.`,
    );
  }

  return isPdf ? "pdf" : "docx";
}

interface PdfTextItem {
  str?: string;
  transform?: number[];
  hasEOL?: boolean;
}

async function extractPdfText(buffer: ArrayBuffer): Promise<{ text: string; pageCount: number }> {
  // Lazy-loaded ONLY on /improve so landing & builder bundles stay light
  const pdfjs = await import("pdfjs-dist");

  // Local worker copied to /public/pdf.worker.min.mjs (zero external CDN calls)
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

  let doc;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(buffer),
      useSystemFonts: true,
    }).promise;
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (/password/i.test(message)) {
      throw new Error(
        "This PDF is password-protected. Please remove the password and try again, or paste your resume text below.",
      );
    }
    throw new Error(
      "Could not read this PDF file. It may be corrupted or unsupported. Try pasting your resume text below.",
    );
  }

  const pageCount = doc.numPages;
  const pages: string[] = [];

  for (let i = 1; i <= doc.numPages; i += 1) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = "";
    let lastY: number | null = null;

    for (const rawItem of content.items) {
      const item = rawItem as PdfTextItem;
      const str = item.str ?? "";
      const y = Array.isArray(item.transform) ? item.transform[5] : null;

      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = str;
      } else {
        if (currentLine && str && !currentLine.endsWith(" ") && !str.startsWith(" ")) {
          currentLine += ` ${str}`;
        } else {
          currentLine += str;
        }
      }

      if (item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = "";
        lastY = null;
      } else if (y !== null) {
        lastY = y;
      }
    }

    if (currentLine.trim()) lines.push(currentLine.trim());
    pages.push(lines.join("\n"));
  }

  await doc.destroy();
  const fullText = pages.join("\n\n").trim();

  if (fullText.replace(/\s+/g, "").length < 15) {
    throw new Error(
      "This PDF appears to be scanned or image-only (no selectable text was found). Please export a text-based PDF, upload a DOCX, or paste your resume text below.",
    );
  }

  return { text: fullText, pageCount };
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  // Lazy-loaded ONLY on /improve
  const mammoth = await import("mammoth");
  try {
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    const text = (result.value ?? "").trim();
    if (text.replace(/\s+/g, "").length < 15) {
      throw new Error(
        "No readable text was found in this DOCX file. It may contain only images. Try pasting your resume text below.",
      );
    }
    return text;
  } catch (err) {
    if (err instanceof Error && err.message.includes("No readable text")) {
      throw err;
    }
    throw new Error(
      "Could not read this DOCX file. Make sure it is a valid Word .docx document or paste your resume text below.",
    );
  }
}

/**
 * Parses a PDF or DOCX completely inside the browser.
 * The file bytes never leave the user's device.
 */
export async function parseResumeFile(file: File): Promise<ParsedFileResult> {
  const fileType = validateResumeFile(file);
  const buffer = await file.arrayBuffer();

  if (fileType === "pdf") {
    const { text, pageCount } = await extractPdfText(buffer);
    return {
      rawText: text,
      resumeData: parseResumeText(text),
      fileType: "pdf",
      pageCount,
    };
  }

  const text = await extractDocxText(buffer);
  return {
    rawText: text,
    resumeData: parseResumeText(text),
    fileType: "docx",
  };
}
