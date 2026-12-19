import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from "docx";
import {
  cleanUrlDisplay,
  ensureHref,
  hasNonEmptyValues,
  type ResumeData,
  type TemplateId,
} from "./resume";

/**
 * Generates a single-column, ATS-safe DOCX document completely in the browser.
 * No tables, no text boxes, no watermarks, no server calls.
 * Empty sections are automatically omitted.
 */
export async function generateResumeDocx(
  data: ResumeData,
  template: TemplateId = "clean",
): Promise<Blob> {
  const isDetailed = template === "detailed";
  const font = isDetailed ? "Calibri" : "Arial";
  const bodySize = isDetailed ? 21 : 19; // half-points: 21 = 10.5pt, 19 = 9.5pt
  const headingSize = isDetailed ? 22 : 20;
  const nameSize = isDetailed ? 44 : 40;
  const titleSize = isDetailed ? 23 : 21;
  const accentColor = "1D4ED8";
  const inkColor = "0F172A";
  const mutedColor = "475569";

  // Content width in twips for Letter (8.5in = 12240 twips) minus 0.5in margins each side (1440)
  const contentWidthTwips = isDetailed ? 10440 : 10800; // 0.6in vs 0.5in margins

  const children: Paragraph[] = [];

  const addSectionHeading = (text: string) => {
    children.push(
      new Paragraph({
        spacing: { before: isDetailed ? 240 : 180, after: isDetailed ? 90 : 60 },
        border: {
          bottom: {
            color: accentColor,
            space: 3,
            style: BorderStyle.SINGLE,
            size: 6,
          },
        },
        keepNext: true,
        children: [
          new TextRun({
            text: text.toUpperCase(),
            font,
            size: headingSize,
            bold: true,
            color: accentColor,
          }),
        ],
      }),
    );
  };

  // Header / Basics
  const { basics } = data;
  if (basics.name.trim()) {
    children.push(
      new Paragraph({
        alignment: isDetailed ? AlignmentType.LEFT : AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: basics.name.trim(),
            font,
            size: nameSize,
            bold: true,
            color: inkColor,
          }),
        ],
      }),
    );
  }

  if (basics.title.trim()) {
    children.push(
      new Paragraph({
        alignment: isDetailed ? AlignmentType.LEFT : AlignmentType.CENTER,
        spacing: { after: 50 },
        children: [
          new TextRun({
            text: basics.title.trim(),
            font,
            size: titleSize,
            bold: false,
            color: mutedColor,
          }),
        ],
      }),
    );
  }

  const contactParts: (TextRun | ExternalHyperlink)[] = [];
  const pushSep = () => {
    if (contactParts.length > 0) {
      contactParts.push(
        new TextRun({
          text: "  •  ",
          font,
          size: bodySize - 1,
          color: "94A3B8",
        }),
      );
    }
  };

  if (basics.email.trim()) {
    pushSep();
    contactParts.push(
      new ExternalHyperlink({
        link: `mailto:${basics.email.trim()}`,
        children: [
          new TextRun({
            text: basics.email.trim(),
            font,
            size: bodySize - 1,
            color: mutedColor,
          }),
        ],
      }),
    );
  }

  if (basics.phone.trim()) {
    pushSep();
    contactParts.push(
      new TextRun({
        text: basics.phone.trim(),
        font,
        size: bodySize - 1,
        color: mutedColor,
      }),
    );
  }

  if (basics.location.trim()) {
    pushSep();
    contactParts.push(
      new TextRun({
        text: basics.location.trim(),
        font,
        size: bodySize - 1,
        color: mutedColor,
      }),
    );
  }

  for (const rawLink of basics.links) {
    const trimmed = rawLink.trim();
    if (!trimmed) continue;
    pushSep();
    contactParts.push(
      new ExternalHyperlink({
        link: ensureHref(trimmed),
        children: [
          new TextRun({
            text: cleanUrlDisplay(trimmed),
            font,
            size: bodySize - 1,
            color: accentColor,
            underline: {},
          }),
        ],
      }),
    );
  }

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: isDetailed ? AlignmentType.LEFT : AlignmentType.CENTER,
        spacing: { after: isDetailed ? 140 : 100 },
        children: contactParts,
      }),
    );
  }

  // Summary
  if (data.summary.trim()) {
    addSectionHeading("Summary");
    children.push(
      new Paragraph({
        spacing: { after: 60, line: isDetailed ? 280 : 250 },
        children: [
          new TextRun({
            text: data.summary.trim(),
            font,
            size: bodySize,
            color: inkColor,
          }),
        ],
      }),
    );
  }

  // Skills
  const filledSkills = data.skills.filter(
    (s) => s.category.trim() || hasNonEmptyValues(s.items),
  );
  if (filledSkills.length > 0) {
    addSectionHeading("Skills");
    for (const group of filledSkills) {
      const itemsText = group.items
        .map((x) => x.trim())
        .filter(Boolean)
        .join(", ");
      const runs: TextRun[] = [];
      if (group.category.trim()) {
        runs.push(
          new TextRun({
            text: `${group.category.trim()}: `,
            font,
            size: bodySize,
            bold: true,
            color: inkColor,
          }),
        );
      }
      if (itemsText) {
        runs.push(
          new TextRun({
            text: itemsText,
            font,
            size: bodySize,
            color: inkColor,
          }),
        );
      }
      if (runs.length > 0) {
        children.push(
          new Paragraph({
            spacing: { after: isDetailed ? 60 : 40, line: 245 },
            children: runs,
          }),
        );
      }
    }
  }

  // Experience
  const filledExp = data.experience.filter(
    (e) =>
      e.role.trim() ||
      e.company.trim() ||
      e.location.trim() ||
      e.start.trim() ||
      e.end.trim() ||
      hasNonEmptyValues(e.bullets),
  );
  if (filledExp.length > 0) {
    addSectionHeading("Experience");
    for (const exp of filledExp) {
      const dateStr = [exp.start.trim(), exp.end.trim()].filter(Boolean).join(" – ");
      const headerRuns: TextRun[] = [];
      if (exp.role.trim()) {
        headerRuns.push(
          new TextRun({
            text: exp.role.trim(),
            font,
            size: bodySize + 1,
            bold: true,
            color: inkColor,
          }),
        );
      }
      if (exp.company.trim()) {
        headerRuns.push(
          new TextRun({
            text: exp.role.trim() ? `  |  ${exp.company.trim()}` : exp.company.trim(),
            font,
            size: bodySize + 1,
            bold: isDetailed,
            color: mutedColor,
          }),
        );
      }
      if (exp.location.trim()) {
        headerRuns.push(
          new TextRun({
            text: ` — ${exp.location.trim()}`,
            font,
            size: bodySize - 1,
            italics: true,
            color: mutedColor,
          }),
        );
      }
      if (dateStr) {
        headerRuns.push(
          new TextRun({
            text: `\t${dateStr}`,
            font,
            size: bodySize - 1,
            color: mutedColor,
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: isDetailed ? 140 : 100, after: 40 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: contentWidthTwips,
            },
          ],
          keepNext: true,
          children: headerRuns,
        }),
      );

      for (const rawBullet of exp.bullets) {
        const bullet = rawBullet.trim();
        if (!bullet) continue;
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: isDetailed ? 45 : 30, line: isDetailed ? 265 : 245 },
            keepLines: true,
            children: [
              new TextRun({
                text: bullet,
                font,
                size: bodySize,
                color: inkColor,
              }),
            ],
          }),
        );
      }
    }
  }

  // Projects
  const filledProjects = data.projects.filter(
    (p) =>
      p.name.trim() ||
      (p.description ?? "").trim() ||
      p.link.trim() ||
      hasNonEmptyValues(p.tech) ||
      hasNonEmptyValues(p.bullets),
  );
  if (filledProjects.length > 0) {
    addSectionHeading("Projects");
    for (const proj of filledProjects) {
      const techStr = proj.tech
        .map((t) => t.trim())
        .filter(Boolean)
        .join(", ");
      const headerChildren: (TextRun | ExternalHyperlink)[] = [];
      if (proj.name.trim()) {
        headerChildren.push(
          new TextRun({
            text: proj.name.trim(),
            font,
            size: bodySize + 1,
            bold: true,
            color: inkColor,
          }),
        );
      }
      if (techStr) {
        headerChildren.push(
          new TextRun({
            text: proj.name.trim() ? `  —  ${techStr}` : techStr,
            font,
            size: bodySize - 1,
            italics: true,
            color: mutedColor,
          }),
        );
      }
      if (proj.link.trim()) {
        headerChildren.push(
          new TextRun({
            text: "\t",
            font,
            size: bodySize - 1,
          }),
        );
        headerChildren.push(
          new ExternalHyperlink({
            link: ensureHref(proj.link.trim()),
            children: [
              new TextRun({
                text: cleanUrlDisplay(proj.link.trim()),
                font,
                size: bodySize - 1,
                color: accentColor,
                underline: {},
              }),
            ],
          }),
        );
      }

      if (headerChildren.length > 0) {
        children.push(
          new Paragraph({
            spacing: { before: isDetailed ? 130 : 90, after: 35 },
            tabStops: [
              {
                type: TabStopType.RIGHT,
                position: contentWidthTwips,
              },
            ],
            keepNext: true,
            children: headerChildren,
          }),
        );
      }

      if (isDetailed && (proj.description ?? "").trim()) {
        children.push(
          new Paragraph({
            spacing: { after: 35, line: 250 },
            children: [
              new TextRun({
                text: proj.description!.trim(),
                font,
                size: bodySize,
                italics: true,
                color: mutedColor,
              }),
            ],
          }),
        );
      }

      for (const rawBullet of proj.bullets) {
        const bullet = rawBullet.trim();
        if (!bullet) continue;
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: isDetailed ? 45 : 30, line: isDetailed ? 265 : 245 },
            keepLines: true,
            children: [
              new TextRun({
                text: bullet,
                font,
                size: bodySize,
                color: inkColor,
              }),
            ],
          }),
        );
      }
    }
  }

  // Education
  const filledEdu = data.education.filter(
    (e) => e.school.trim() || e.degree.trim() || e.years.trim() || e.notes.trim(),
  );
  if (filledEdu.length > 0) {
    addSectionHeading("Education");
    for (const edu of filledEdu) {
      const runs: TextRun[] = [];
      if (edu.school.trim()) {
        runs.push(
          new TextRun({
            text: edu.school.trim(),
            font,
            size: bodySize + 1,
            bold: true,
            color: inkColor,
          }),
        );
      }
      if (edu.degree.trim()) {
        runs.push(
          new TextRun({
            text: edu.school.trim() ? `  |  ${edu.degree.trim()}` : edu.degree.trim(),
            font,
            size: bodySize,
            color: mutedColor,
          }),
        );
      }
      if (edu.years.trim()) {
        runs.push(
          new TextRun({
            text: `\t${edu.years.trim()}`,
            font,
            size: bodySize - 1,
            color: mutedColor,
          }),
        );
      }
      children.push(
        new Paragraph({
          spacing: { before: isDetailed ? 100 : 75, after: edu.notes.trim() ? 25 : 40 },
          tabStops: [
            {
              type: TabStopType.RIGHT,
              position: contentWidthTwips,
            },
          ],
          keepNext: Boolean(edu.notes.trim()),
          children: runs,
        }),
      );
      if (edu.notes.trim()) {
        children.push(
          new Paragraph({
            spacing: { after: 45, line: 245 },
            children: [
              new TextRun({
                text: edu.notes.trim(),
                font,
                size: bodySize - 1,
                color: mutedColor,
              }),
            ],
          }),
        );
      }
    }
  }

  // Extras
  const filledExtras = data.extras.map((x) => x.trim()).filter(Boolean);
  if (filledExtras.length > 0) {
    addSectionHeading("Additional");
    for (const extra of filledExtras) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 35, line: 245 },
          keepLines: true,
          children: [
            new TextRun({
              text: extra,
              font,
              size: bodySize,
              color: inkColor,
            }),
          ],
        }),
      );
    }
  }

  const margin = isDetailed ? 900 : 720; // 0.625in vs 0.5in
  const doc = new Document({
    creator: "Resume Builder",
    title: basics.name.trim() ? `${basics.name.trim()} — Resume` : "Resume",
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: margin,
              right: margin,
              bottom: margin,
              left: margin,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export function getResumeFilename(data: ResumeData, ext: "docx" | "pdf"): string {
  const base = data.basics.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "resume"}.${ext}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
