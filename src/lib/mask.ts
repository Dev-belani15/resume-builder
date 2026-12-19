export interface KnownIdentity {
  name?: string;
  email?: string;
  phone?: string;
  links?: string[];
}

export interface MaskCounts {
  names: number;
  emails: number;
  phones: number;
  links: number;
}

export interface MaskResult {
  maskedText: string;
  map: Record<string, string>;
  counts: MaskCounts;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const URL_REGEX =
  /\b(?:https?:\/\/[^\s,;|<>()"']+|(?:www\.)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\/[^\s,;|<>()"']*(?:linkedin|github|gitlab|portfolio|behance|dribbble)[^\s,;|<>()"']*|(?:linkedin\.com|github\.com|gitlab\.com|x\.com|twitter\.com|medium\.com)\/[^\s,;|<>()"']*)/gi;
const PHONE_REGEX =
  /(?<!\w)(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,4}[\s.-])\d{3,4}[\s.-]\d{4}(?!\w)|(?<!\w)\+\d{10,14}(?!\w)/g;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function registerPlaceholder(
  value: string,
  baseLabel: string,
  map: Record<string, string>,
  reverseMap: Map<string, string>,
  counters: Record<string, number>,
): string {
  const existing = reverseMap.get(value);
  if (existing) return existing;

  const count = (counters[baseLabel] ?? 0) + 1;
  counters[baseLabel] = count;

  const placeholder =
    baseLabel === "LINK"
      ? `{{LINK_${count}}}`
      : count === 1
        ? `{{${baseLabel}}}`
        : `{{${baseLabel}_${count}}}`;

  map[placeholder] = value;
  reverseMap.set(value, placeholder);
  return placeholder;
}

/**
 * Masks personal identity details (name, email, phone, and profile links)
 * in the browser before any text is sent to an AI provider.
 * The returned map allows exact round-trip restoration via restoreText().
 */
export function maskText(text: string, identity: KnownIdentity = {}): MaskResult {
  const map: Record<string, string> = {};
  const reverseMap = new Map<string, string>();
  const counters: Record<string, number> = {};
  const counts: MaskCounts = { names: 0, emails: 0, phones: 0, links: 0 };

  let masked = text;

  const replaceLiteral = (rawValue: string, label: keyof MaskCounts, base: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) return;
    const regex = new RegExp(escapeRegExp(trimmed), "gi");
    masked = masked.replace(regex, (match) => {
      const placeholder = registerPlaceholder(match, base, map, reverseMap, counters);
      counts[label] += 1;
      return placeholder;
    });
  };

  // 1. Replace explicit links from known identity first (longest first so prefixes don't break)
  const knownLinks = [...(identity.links ?? [])]
    .map((l) => l.trim())
    .filter((l) => l.length > 3)
    .sort((a, b) => b.length - a.length);

  for (const link of knownLinks) {
    replaceLiteral(link, "links", "LINK");
    const stripped = link.replace(/^https?:\/\//i, "").replace(/\/$/, "");
    if (stripped && stripped !== link) {
      replaceLiteral(stripped, "links", "LINK");
    }
  }

  // 2. Replace explicit email & phone from known identity
  if (identity.email) {
    replaceLiteral(identity.email, "emails", "EMAIL");
  }
  if (identity.phone) {
    replaceLiteral(identity.phone, "phones", "PHONE");
  }

  // 3. Regex sweep for any remaining URLs/profile links
  masked = masked.replace(URL_REGEX, (match) => {
    // Clean trailing punctuation that is not part of the URL
    const trailingMatch = match.match(/[.,;:!?]+$/);
    const trailing = trailingMatch ? trailingMatch[0] : "";
    const core = trailing ? match.slice(0, -trailing.length) : match;
    if (!core || core.includes("{{")) return match;
    const placeholder = registerPlaceholder(core, "LINK", map, reverseMap, counters);
    counts.links += 1;
    return `${placeholder}${trailing}`;
  });

  // 4. Regex sweep for any remaining emails
  masked = masked.replace(EMAIL_REGEX, (match) => {
    if (match.includes("{{")) return match;
    const placeholder = registerPlaceholder(match, "EMAIL", map, reverseMap, counters);
    counts.emails += 1;
    return placeholder;
  });

  // 5. Regex sweep for any remaining phone numbers
  masked = masked.replace(PHONE_REGEX, (match) => {
    if (match.includes("{{")) return match;
    const digits = match.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) return match;
    const placeholder = registerPlaceholder(match, "PHONE", map, reverseMap, counters);
    counts.phones += 1;
    return placeholder;
  });

  // 6. Replace explicit full name (and avoid matching inside already-created placeholders)
  const fullName = identity.name?.trim();
  if (fullName && fullName.length >= 2) {
    const regex = new RegExp(`(?<!\\w)${escapeRegExp(fullName)}(?!\\w)`, "gi");
    masked = masked.replace(regex, (match) => {
      const placeholder = registerPlaceholder(match, "NAME", map, reverseMap, counters);
      counts.names += 1;
      return placeholder;
    });

    // Also mask distinctive first/last name tokens (length >= 3) when full name has 2+ words
    // so mentions like "Maya led..." are anonymized too, without masking short words.
    const parts = fullName
      .split(/\s+/)
      .map((p) => p.replace(/[^a-zA-Z'-]/g, ""))
      .filter((p) => p.length >= 3);
    if (parts.length >= 2) {
      for (const part of parts) {
        const partRegex = new RegExp(`(?<!\\w)${escapeRegExp(part)}(?!\\w)`, "g");
        masked = masked.replace(partRegex, (match) => {
          const placeholder = registerPlaceholder(
            match,
            "NAME",
            map,
            reverseMap,
            counters,
          );
          counts.names += 1;
          return placeholder;
        });
      }
    }
  }

  return { maskedText: masked, map, counts };
}

/**
 * Restores all masked placeholders back to their exact original values.
 * Guaranteed exact round-trip for every placeholder registered in map.
 */
export function restoreText(text: string, map: Record<string, string>): string {
  if (!text) return text;
  let restored = text;
  // Sort keys longest-first so {{LINK_10}} is replaced before {{LINK_1}}
  const keys = Object.keys(map).sort((a, b) => b.length - a.length);
  for (const key of keys) {
    restored = restored.split(key).join(map[key]);
  }
  return restored;
}

const PLACEHOLDER_PATTERN = /\{\{\s*[A-Z][A-Z0-9_]*\s*\}\}/;

export function hasUnresolvedPlaceholders(text: string): boolean {
  return PLACEHOLDER_PATTERN.test(text);
}

/**
 * Checks whether an improved bullet introduces brand-new numeric claims
 * (like "35%", "$2M", "50k") that were not present in the original text.
 */
export function findInventedNumbers(original: string, improved: string): string[] {
  const numRegex = /\$?\d+(?:[.,]\d+)?%?[kKmMbB]?\+?/g;
  const origSet = new Set(
    (original.match(numRegex) ?? []).map((n) => n.toLowerCase()),
  );
  const improvedNums = improved.match(numRegex) ?? [];
  return [...new Set(improvedNums.filter((n) => !origSet.has(n.toLowerCase())))];
}
