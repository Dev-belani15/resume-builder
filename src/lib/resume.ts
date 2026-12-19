export type TemplateId = "clean" | "detailed";

export interface ResumeBasics {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  description?: string;
  tech: string[];
  link: string;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  years: string;
  notes: string;
}

export interface ResumeData {
  basics: ResumeBasics;
  summary: string;
  skills: SkillGroup[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  extras: string[];
}

export function createId(prefix = "item"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyResume(): ResumeData {
  return {
    basics: {
      name: "",
      title: "",
      email: "",
      phone: "",
      location: "",
      links: [],
    },
    summary: "",
    skills: [],
    experience: [],
    projects: [],
    education: [],
    extras: [],
  };
}

export function createSampleResume(): ResumeData {
  return {
    basics: {
      name: "Maya Patel",
      title: "Full-Stack Software Engineer",
      email: "maya.patel@example.com",
      phone: "+1 (415) 555-0148",
      location: "San Francisco, CA",
      links: [
        "https://linkedin.com/in/mayapatel-dev",
        "https://github.com/mayapatel",
        "https://mayapatel.dev",
      ],
    },
    summary:
      "Full-stack software engineer with 4+ years building reliable TypeScript, React, and Node.js web applications. Focused on web performance, clean API design, and accessible user experiences that improve team velocity and customer satisfaction.",
    skills: [
      {
        id: "skill-1",
        category: "Languages",
        items: ["TypeScript", "JavaScript", "Python", "SQL", "HTML/CSS"],
      },
      {
        id: "skill-2",
        category: "Frameworks & Tools",
        items: ["React", "Next.js", "Node.js", "PostgreSQL", "Tailwind CSS", "Docker"],
      },
      {
        id: "skill-3",
        category: "Cloud & Quality",
        items: ["Vercel", "AWS (S3, Lambda)", "GitHub Actions", "Playwright", "Vitest"],
      },
    ],
    experience: [
      {
        id: "exp-1",
        role: "Software Engineer",
        company: "Northstar Cloud",
        location: "San Francisco, CA",
        start: "Jun 2023",
        end: "Present",
        bullets: [
          "Led migration of the customer analytics dashboard to Next.js App Router, reducing median page load time from 2.4s to 0.9s.",
          "Designed and shipped a role-based REST API in Node.js and PostgreSQL serving 120k daily active requests with 99.95% uptime.",
          "Built automated Playwright regression tests in CI, cutting pre-release bug escapes by 40%.",
        ],
      },
      {
        id: "exp-2",
        role: "Junior Full-Stack Developer",
        company: "Brightleaf Labs",
        location: "Remote",
        start: "Jul 2021",
        end: "May 2023",
        bullets: [
          "Developed accessible onboarding forms and live preview components in React and TypeScript used by 18k monthly users.",
          "Refactored legacy SQL reporting queries and added targeted indexes, lowering report generation time by 65%.",
          "Collaborated with product designers to standardize reusable UI components across 3 web applications.",
        ],
      },
    ],
    projects: [
      {
        id: "proj-1",
        name: "DocuCheck CLI",
        description: "Open-source markdown link and accessibility checker for docs sites.",
        tech: ["TypeScript", "Node.js", "GitHub Actions"],
        link: "https://github.com/mayapatel/docucheck-cli",
        bullets: [
          "Built a zero-config CLI tool that catches broken links and missing image alt text across static sites.",
          "Adopted by 12 open-source repositories via a reusable GitHub Action workflow.",
        ],
      },
      {
        id: "proj-2",
        name: "BudgetPulse",
        description: "Local-first personal expense tracker with CSV import.",
        tech: ["React", "Tailwind CSS", "IndexedDB"],
        link: "https://github.com/mayapatel/budgetpulse",
        bullets: [
          "Implemented browser-only CSV parsing and monthly category charts with zero server storage.",
        ],
      },
    ],
    education: [
      {
        id: "edu-1",
        school: "University of California, Davis",
        degree: "B.S. in Computer Science",
        years: "2017 – 2021",
        notes: "GPA: 3.7/4.0 · Coursework: Data Structures, Operating Systems, Databases",
      },
    ],
    extras: [
      "AWS Certified Cloud Practitioner (2024)",
      "Volunteer Mentor — Code for Good Web Development Workshop",
    ],
  };
}

export function cleanUrlDisplay(url: string): string {
  return url.trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function ensureHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function hasNonEmptyValues(arr: string[] | undefined): boolean {
  return Array.isArray(arr) && arr.some((item) => item.trim().length > 0);
}

export function isResumeEmpty(data: ResumeData): boolean {
  const b = data.basics;
  const basicsFilled =
    Boolean(b.name.trim()) ||
    Boolean(b.title.trim()) ||
    Boolean(b.email.trim()) ||
    Boolean(b.phone.trim()) ||
    Boolean(b.location.trim()) ||
    hasNonEmptyValues(b.links);

  const summaryFilled = Boolean(data.summary.trim());
  const skillsFilled = data.skills.some(
    (s) => s.category.trim() || hasNonEmptyValues(s.items),
  );
  const expFilled = data.experience.some(
    (e) =>
      e.role.trim() ||
      e.company.trim() ||
      e.location.trim() ||
      e.start.trim() ||
      e.end.trim() ||
      hasNonEmptyValues(e.bullets),
  );
  const projFilled = data.projects.some(
    (p) =>
      p.name.trim() ||
      (p.description ?? "").trim() ||
      p.link.trim() ||
      hasNonEmptyValues(p.tech) ||
      hasNonEmptyValues(p.bullets),
  );
  const eduFilled = data.education.some(
    (e) =>
      e.school.trim() || e.degree.trim() || e.years.trim() || e.notes.trim(),
  );
  const extrasFilled = hasNonEmptyValues(data.extras);

  return !(
    basicsFilled ||
    summaryFilled ||
    skillsFilled ||
    expFilled ||
    projFilled ||
    eduFilled ||
    extrasFilled
  );
}

export function normalizeResumeData(raw: unknown): ResumeData {
  const empty = createEmptyResume();
  if (!raw || typeof raw !== "object") return empty;
  const r = raw as Partial<ResumeData>;

  const str = (v: unknown): string => (typeof v === "string" ? v : "");
  const strArr = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];

  const basicsRaw = (r.basics && typeof r.basics === "object" ? r.basics : {}) as Partial<ResumeBasics>;

  return {
    basics: {
      name: str(basicsRaw.name),
      title: str(basicsRaw.title),
      email: str(basicsRaw.email),
      phone: str(basicsRaw.phone),
      location: str(basicsRaw.location),
      links: strArr(basicsRaw.links),
    },
    summary: str(r.summary),
    skills: Array.isArray(r.skills)
      ? r.skills.map((item) => {
          const s = (item && typeof item === "object" ? item : {}) as Partial<SkillGroup>;
          return {
            id: str(s.id) || createId("skill"),
            category: str(s.category),
            items: strArr(s.items),
          };
        })
      : [],
    experience: Array.isArray(r.experience)
      ? r.experience.map((item) => {
          const e = (item && typeof item === "object" ? item : {}) as Partial<ExperienceItem>;
          return {
            id: str(e.id) || createId("exp"),
            role: str(e.role),
            company: str(e.company),
            location: str(e.location),
            start: str(e.start),
            end: str(e.end),
            bullets: strArr(e.bullets),
          };
        })
      : [],
    projects: Array.isArray(r.projects)
      ? r.projects.map((item) => {
          const p = (item && typeof item === "object" ? item : {}) as Partial<ProjectItem>;
          return {
            id: str(p.id) || createId("proj"),
            name: str(p.name),
            description: str(p.description),
            tech: strArr(p.tech),
            link: str(p.link),
            bullets: strArr(p.bullets),
          };
        })
      : [],
    education: Array.isArray(r.education)
      ? r.education.map((item) => {
          const e = (item && typeof item === "object" ? item : {}) as Partial<EducationItem>;
          return {
            id: str(e.id) || createId("edu"),
            school: str(e.school),
            degree: str(e.degree),
            years: str(e.years),
            notes: str(e.notes),
          };
        })
      : [],
    extras: strArr(r.extras),
  };
}

export interface BulletReference {
  id: string;
  section: "experience" | "projects";
  entryId: string;
  entryLabel: string;
  bulletIndex: number;
  text: string;
}

export function collectBullets(data: ResumeData): BulletReference[] {
  const refs: BulletReference[] = [];
  for (const exp of data.experience) {
    const label = [exp.role, exp.company].filter(Boolean).join(" at ") || "Experience";
    exp.bullets.forEach((bullet, idx) => {
      const trimmed = bullet.trim();
      if (!trimmed) return;
      refs.push({
        id: `exp:${exp.id}:${idx}`,
        section: "experience",
        entryId: exp.id,
        entryLabel: label,
        bulletIndex: idx,
        text: trimmed,
      });
    });
  }
  for (const proj of data.projects) {
    const label = proj.name.trim() || "Project";
    proj.bullets.forEach((bullet, idx) => {
      const trimmed = bullet.trim();
      if (!trimmed) return;
      refs.push({
        id: `proj:${proj.id}:${idx}`,
        section: "projects",
        entryId: proj.id,
        entryLabel: label,
        bulletIndex: idx,
        text: trimmed,
      });
    });
  }
  return refs;
}

export function resumeToPlainText(data: ResumeData): string {
  const lines: string[] = [];
  const b = data.basics;

  if (b.name.trim()) lines.push(b.name.trim());
  if (b.title.trim()) lines.push(b.title.trim());

  const contact = [
    b.email.trim(),
    b.phone.trim(),
    b.location.trim(),
    ...b.links.map((l) => l.trim()).filter(Boolean),
  ].filter(Boolean);
  if (contact.length > 0) lines.push(contact.join(" | "));

  if (data.summary.trim()) {
    lines.push("", "SUMMARY", data.summary.trim());
  }

  const filledSkills = data.skills.filter(
    (s) => s.category.trim() || hasNonEmptyValues(s.items),
  );
  if (filledSkills.length > 0) {
    lines.push("", "SKILLS");
    for (const group of filledSkills) {
      const items = group.items.map((x) => x.trim()).filter(Boolean).join(", ");
      lines.push(group.category.trim() ? `${group.category.trim()}: ${items}` : items);
    }
  }

  const filledExp = data.experience.filter(
    (e) => e.role.trim() || e.company.trim() || hasNonEmptyValues(e.bullets),
  );
  if (filledExp.length > 0) {
    lines.push("", "EXPERIENCE");
    for (const exp of filledExp) {
      const title = [exp.role.trim(), exp.company.trim()].filter(Boolean).join(" — ");
      const dates = [exp.start.trim(), exp.end.trim()].filter(Boolean).join(" – ");
      const meta = [dates, exp.location.trim()].filter(Boolean).join(" | ");
      lines.push(meta ? `${title} (${meta})` : title);
      for (const bullet of exp.bullets) {
        if (bullet.trim()) lines.push(`- ${bullet.trim()}`);
      }
    }
  }

  const filledProj = data.projects.filter(
    (p) =>
      p.name.trim() ||
      (p.description ?? "").trim() ||
      hasNonEmptyValues(p.bullets) ||
      hasNonEmptyValues(p.tech),
  );
  if (filledProj.length > 0) {
    lines.push("", "PROJECTS");
    for (const proj of filledProj) {
      const tech = proj.tech.map((t) => t.trim()).filter(Boolean).join(", ");
      const header = [proj.name.trim(), tech ? `[${tech}]` : "", proj.link.trim()]
        .filter(Boolean)
        .join(" ");
      if (header) lines.push(header);
      if ((proj.description ?? "").trim()) lines.push(proj.description!.trim());
      for (const bullet of proj.bullets) {
        if (bullet.trim()) lines.push(`- ${bullet.trim()}`);
      }
    }
  }

  const filledEdu = data.education.filter(
    (e) => e.school.trim() || e.degree.trim() || e.years.trim() || e.notes.trim(),
  );
  if (filledEdu.length > 0) {
    lines.push("", "EDUCATION");
    for (const edu of filledEdu) {
      const line = [edu.degree.trim(), edu.school.trim(), edu.years.trim()]
        .filter(Boolean)
        .join(" — ");
      lines.push(line);
      if (edu.notes.trim()) lines.push(edu.notes.trim());
    }
  }

  const filledExtras = data.extras.map((x) => x.trim()).filter(Boolean);
  if (filledExtras.length > 0) {
    lines.push("", "ADDITIONAL");
    for (const extra of filledExtras) lines.push(`- ${extra}`);
  }

  return lines.join("\n").trim();
}
