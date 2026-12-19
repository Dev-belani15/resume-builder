import {
  createEmptyResume,
  createId,
  type EducationItem,
  type ExperienceItem,
  type ProjectItem,
  type ResumeData,
  type SkillGroup,
} from "./resume";

type SectionKey =
  | "header"
  | "summary"
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "extras";

const SECTION_PATTERNS: Array<{ key: SectionKey; patterns: RegExp[] }> = [
  {
    key: "summary",
    patterns: [
      /^(?:professional\s+)?summary$/i,
      /^(?:career\s+)?objective$/i,
      /^profile$/i,
      /^about(?:\s+me)?$/i,
    ],
  },
  {
    key: "skills",
    patterns: [
      /^(?:technical\s+|core\s+|key\s+)?skills(?:\s*&\s*technologies|\s+and\s+tools)?$/i,
      /^technologies(?:\s*&\s*tools)?$/i,
      /^tech\s+stack$/i,
      /^competencies$/i,
    ],
  },
  {
    key: "experience",
    patterns: [
      /^(?:work\s+|professional\s+|relevant\s+)?experience$/i,
      /^employment(?:\s+history)?$/i,
      /^work\s+history$/i,
      /^internships?$/i,
    ],
  },
  {
    key: "projects",
    patterns: [
      /^(?:personal\s+|key\s+|selected\s+|featured\s+|academic\s+)?projects?$/i,
      /^open\s+source$/i,
    ],
  },
  {
    key: "education",
    patterns: [/^education(?:\s*&\s*training)?$/i, /^academics?$/i],
  },
  {
    key: "extras",
    patterns: [
      /^certifications?(?:\s*&\s*awards)?$/i,
      /^licenses?\s*(?:&|and)\s*certifications?$/i,
      /^awards?(?:\s*&\s*honors?)?$/i,
      /^honors?$/i,
      /^achievements?$/i,
      /^publications?$/i,
      /^volunteering|volunteer(?:\s+experience)?$/i,
      /^additional(?:\s+information)?$/i,
      /^extras?$/i,
      /^languages?$/i,
      /^interests?$/i,
    ],
  },
];

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_RE =
  /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]\d{4}|\+\d{10,14}/;
const URL_RE =
  /(?:https?:\/\/[^\s,;|<>()]+|(?:www\.)?(?:linkedin|github|gitlab|x|twitter|medium)\.com\/[^\s,;|<>()]+)/gi;
const DATE_RANGE_RE =
  /((?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4}\s*(?:–|—|-|to)\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+)?(?:\d{4}|Present|Current|Now))/i;
const BULLET_PREFIX_RE = /^(?:[•◦▪▸►*\-–—]+|\d+[.)])\s+/;

function detectSectionHeading(line: string): SectionKey | null {
  const cleaned = line
    .trim()
    .replace(/[:_]+$/, "")
    .replace(/\s+/g, " ");
  if (!cleaned || cleaned.length > 42) return null;
  for (const { key, patterns } of SECTION_PATTERNS) {
    if (patterns.some((p) => p.test(cleaned))) return key;
  }
  return null;
}

function isBulletLine(line: string): boolean {
  return BULLET_PREFIX_RE.test(line.trim());
}

function stripBullet(line: string): string {
  return line.trim().replace(BULLET_PREFIX_RE, "").trim();
}

function parseBasics(lines: string[], data: ResumeData): void {
  const cleanLines = lines.map((l) => l.trim()).filter(Boolean);
  if (cleanLines.length === 0) return;

  const fullHeader = cleanLines.join("\n");

  const emailMatch = fullHeader.match(EMAIL_RE);
  if (emailMatch) data.basics.email = emailMatch[0];

  const phoneMatch = fullHeader.match(PHONE_RE);
  if (phoneMatch) data.basics.phone = phoneMatch[0].trim();

  const urlMatches = fullHeader.match(URL_RE) ?? [];
  data.basics.links = [...new Set(urlMatches.map((u) => u.replace(/[.,;]+$/, "")))];

  // First line that isn't purely contact info is likely the name
  const nonContactLines = cleanLines.filter(
    (line) =>
      !EMAIL_RE.test(line) &&
      !PHONE_RE.test(line) &&
      !(URL_RE.lastIndex = 0, URL_RE.test(line)),
  );
  if (nonContactLines[0]) {
    data.basics.name = nonContactLines[0];
  }
  if (nonContactLines[1]) {
    // Check if looks like a location (City, ST) vs title
    if (/^[A-Za-z .'-]+,\s*[A-Za-z .'-]+$/.test(nonContactLines[1]) && nonContactLines[1].length < 40) {
      data.basics.location = nonContactLines[1];
    } else {
      data.basics.title = nonContactLines[1];
    }
  }
  // Extract location from contact line segments
  if (!data.basics.location) {
    for (const line of cleanLines) {
      const segments = line.split(/[|•·]/).map((s) => s.trim());
      for (const seg of segments) {
        if (
          !EMAIL_RE.test(seg) &&
          !PHONE_RE.test(seg) &&
          !/https?:\/\//i.test(seg) &&
          /^[A-Za-z .'-]+,\s*[A-Z]{2}(?:\s+\d{5})?$/.test(seg)
        ) {
          data.basics.location = seg;
          break;
        }
        if (
          !EMAIL_RE.test(seg) &&
          !PHONE_RE.test(seg) &&
          !/https?:\/\//i.test(seg) &&
          /^[A-Za-z .'-]+,\s*[A-Za-z ]+$/.test(seg) &&
          seg.length < 35 &&
          seg !== data.basics.name
        ) {
          data.basics.location = seg;
          break;
        }
      }
      if (data.basics.location) break;
    }
  }
}

function parseSkills(lines: string[]): SkillGroup[] {
  const groups: SkillGroup[] = [];
  for (const raw of lines) {
    const line = stripBullet(raw);
    if (!line) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 36) {
      const category = line.slice(0, colonIdx).trim();
      const rest = line.slice(colonIdx + 1).trim();
      const items = rest
        .split(/[,;|•]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (category || items.length > 0) {
        groups.push({ id: createId("skill"), category, items });
      }
    } else {
      const items = line
        .split(/[,;|•]/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (items.length > 0) {
        groups.push({
          id: createId("skill"),
          category: groups.length === 0 ? "Skills" : "Additional",
          items,
        });
      }
    }
  }
  return groups;
}

function parseExperience(lines: string[]): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const flush = () => {
    if (
      current &&
      (current.role || current.company || current.bullets.length > 0)
    ) {
      items.push(current);
    }
    current = null;
  };

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (isBulletLine(trimmed)) {
      if (!current) {
        current = {
          id: createId("exp"),
          role: "",
          company: "",
          location: "",
          start: "",
          end: "",
          bullets: [],
        };
      }
      const text = stripBullet(trimmed);
      if (text) current.bullets.push(text);
      continue;
    }

    const dateMatch = trimmed.match(DATE_RANGE_RE);
    const hasSeparator = /[|—–]/.test(trimmed) || /\s+at\s+/i.test(trimmed);

    if (dateMatch || (hasSeparator && (!current || current.bullets.length > 0))) {
      flush();
      let start = "";
      let end = "";
      let remainder = trimmed;
      if (dateMatch) {
        const range = dateMatch[1];
        const parts = range.split(/\s*(?:–|—|-|\bto\b)\s*/i);
        start = parts[0]?.trim() ?? "";
        end = parts[1]?.trim() ?? "";
        remainder = trimmed.replace(range, "").replace(/[()|,\s]+$/g, "").trim();
      }
      const segs = remainder
        .split(/\s*(?:\||—|–|\s+at\s+)\s*/i)
        .map((s) => s.trim())
        .filter(Boolean);

      current = {
        id: createId("exp"),
        role: segs[0] ?? "",
        company: segs[1] ?? "",
        location: segs[2] ?? "",
        start,
        end,
        bullets: [],
      };
    } else if (!current) {
      current = {
        id: createId("exp"),
        role: trimmed,
        company: "",
        location: "",
        start: "",
        end: "",
        bullets: [],
      };
    } else if (!current.company && current.bullets.length === 0) {
      current.company = trimmed;
    } else if (current.bullets.length > 0) {
      // Continuation of previous bullet or new entry headline
      if (/^[A-Z]/.test(trimmed) && trimmed.length < 75 && !/[.!?]$/.test(trimmed)) {
        flush();
        current = {
          id: createId("exp"),
          role: trimmed,
          company: "",
          location: "",
          start: "",
          end: "",
          bullets: [],
        };
      } else {
        current.bullets[current.bullets.length - 1] += ` ${trimmed}`;
      }
    } else {
      current.bullets.push(trimmed);
    }
  }

  flush();
  return items;
}

function parseProjects(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = [];
  let current: ProjectItem | null = null;

  const flush = () => {
    if (
      current &&
      (current.name || current.bullets.length > 0 || current.tech.length > 0)
    ) {
      items.push(current);
    }
    current = null;
  };

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    if (isBulletLine(trimmed)) {
      if (!current) {
        current = {
          id: createId("proj"),
          name: "",
          tech: [],
          link: "",
          bullets: [],
        };
      }
      const text = stripBullet(trimmed);
      if (text) current.bullets.push(text);
      continue;
    }

    const linkMatch = trimmed.match(URL_RE);
    const link = linkMatch ? linkMatch[0] : "";
    const withoutLink = link ? trimmed.replace(link, "").trim() : trimmed;
    const isLikelyHeader =
      !current ||
      current.bullets.length > 0 ||
      /[|—–]/.test(withoutLink) ||
      Boolean(link);

    if (isLikelyHeader || !current) {
      flush();
      const parts = withoutLink
        .split(/\s*(?:\||—|–)\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      const name = parts[0] ?? "";
      const tech = parts[1]
        ? parts[1]
            .replace(/^[\[(]|[\])]$/g, "")
            .split(/[,;/]/)
            .map((t) => t.trim())
            .filter(Boolean)
        : [];
      current = {
        id: createId("proj"),
        name,
        tech,
        link,
        bullets: [],
      };
    } else {
      current.bullets.push(trimmed);
    }
  }

  flush();
  return items;
}

function parseEducation(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  const flush = () => {
    if (current && (current.school || current.degree || current.years)) {
      items.push(current);
    }
    current = null;
  };

  for (const raw of lines) {
    const trimmed = stripBullet(raw);
    if (!trimmed) continue;

    const dateMatch = trimmed.match(DATE_RANGE_RE) ?? trimmed.match(/\b((?:19|20)\d{2})\b/);
    const isDegreeOrSchool =
      /university|college|institute|school|academy|b\.?s\.?|b\.?a\.?|b\.?tech|m\.?s\.?|m\.?sc|m\.?tech|ph\.?d|bachelor|master/i.test(
        trimmed,
      );

    if (!current || (isDegreeOrSchool && (current.degree || current.school) && current.notes)) {
      if (current && isDegreeOrSchool && !current.degree && current.school) {
        current.degree = trimmed;
        continue;
      }
      flush();
      let years = "";
      let rest = trimmed;
      if (dateMatch) {
        years = dateMatch[1].trim();
        rest = trimmed.replace(dateMatch[1], "").replace(/[()|,\s]+$/g, "").trim();
      }
      const parts = rest
        .split(/\s*(?:\||—|–)\s*/)
        .map((s) => s.trim())
        .filter(Boolean);
      current = {
        id: createId("edu"),
        school: parts[0] ?? "",
        degree: parts[1] ?? "",
        years,
        notes: "",
      };
    } else if (!current.degree && isDegreeOrSchool) {
      let rest = trimmed;
      if (!current.years && dateMatch) {
        current.years = dateMatch[1].trim();
        rest = trimmed.replace(dateMatch[1], "").replace(/[()|,\s]+$/g, "").trim();
      }
      current.degree = rest;
    } else if (!current.years && dateMatch && trimmed.length < 28) {
      current.years = dateMatch[1].trim();
    } else {
      current.notes = current.notes ? `${current.notes} · ${trimmed}` : trimmed;
    }
  }

  flush();
  return items;
}

/**
 * Best-effort section parser mapping extracted plain text into ResumeData.
 * Pure TypeScript, zero server or DOM dependencies — unit testable directly.
 */
export function parseResumeText(rawText: string): ResumeData {
  const data = createEmptyResume();
  const lines = rawText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n");

  const buckets: Record<SectionKey, string[]> = {
    header: [],
    summary: [],
    skills: [],
    experience: [],
    projects: [],
    education: [],
    extras: [],
  };

  let currentSection: SectionKey = "header";
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (buckets[currentSection].length > 0) {
        buckets[currentSection].push("");
      }
      continue;
    }
    const heading = detectSectionHeading(trimmed);
    if (heading) {
      currentSection = heading;
      continue;
    }
    buckets[currentSection].push(trimmed);
  }

  parseBasics(buckets.header, data);

  const summaryText = buckets.summary
    .map((l) => l.trim())
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  data.summary = summaryText;

  data.skills = parseSkills(buckets.skills.filter(Boolean));
  data.experience = parseExperience(buckets.experience);
  data.projects = parseProjects(buckets.projects);
  data.education = parseEducation(buckets.education);
  data.extras = buckets.extras
    .map((l) => stripBullet(l))
    .filter(Boolean);

  return data;
}
