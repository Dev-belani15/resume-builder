export interface FeatureFlags {
  aiReview: boolean;
  githubImport: boolean;
  docxExport: boolean;
  detailedTemplate: boolean;
}

function parseFlag(value: string | undefined, defaultValue = true): boolean {
  if (value === undefined || value.trim() === "") return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (["false", "0", "off", "no"].includes(normalized)) return false;
  if (["true", "1", "on", "yes"].includes(normalized)) return true;
  return defaultValue;
}

export function getFeatureFlags(): FeatureFlags {
  return {
    aiReview: parseFlag(process.env.NEXT_PUBLIC_FLAG_AI_REVIEW, true),
    githubImport: parseFlag(process.env.NEXT_PUBLIC_FLAG_GITHUB_IMPORT, true),
    docxExport: parseFlag(process.env.NEXT_PUBLIC_FLAG_DOCX_EXPORT, true),
    detailedTemplate: parseFlag(process.env.NEXT_PUBLIC_FLAG_DETAILED_TEMPLATE, true),
  };
}
