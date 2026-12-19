import { z } from "zod";

export const TaskTypeSchema = z.enum(["analyze", "build", "bullet"]);
export type TaskType = z.infer<typeof TaskTypeSchema>;

export const ImprovedBulletSchema = z.object({
  id: z.string().optional().default(""),
  original: z.string().min(1),
  improved: z.string().min(1),
  reason: z.string().optional().default(""),
});

export const AiImprovementSchema = z.object({
  score: z.number().min(0).max(100),
  scoreReasons: z.array(z.string()).default([]),
  improvedSummary: z.string().default(""),
  improvedBullets: z.array(ImprovedBulletSchema).default([]),
  missingSections: z.array(z.string()).default([]),
  suggestedSkills: z.array(z.string()).default([]),
});

export type ImprovedBullet = z.infer<typeof ImprovedBulletSchema>;
export type AiImprovement = z.infer<typeof AiImprovementSchema>;

export interface ImproveApiResponse extends AiImprovement {
  provider: "groq" | "gemini";
}

export const ImproveRequestSchema = z.object({
  maskedText: z.string().trim().min(20, "Resume text is too short to analyze.").max(25000, "Resume text exceeds the 25,000 character limit."),
  taskType: TaskTypeSchema.default("analyze"),
  targetRole: z.string().max(120).optional(),
  bullets: z
    .array(
      z.object({
        id: z.string().max(80),
        text: z.string().min(1).max(600),
      }),
    )
    .max(40)
    .optional(),
});

export type ImproveRequestPayload = z.infer<typeof ImproveRequestSchema>;

/**
 * Strips markdown code fences if a model wraps JSON in ```json ... ```
 * and parses/validates against AiImprovementSchema.
 */
export function parseAiJson(raw: string): AiImprovement {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI response did not contain a valid JSON object.");
  }

  const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;

  // Tolerate minor casing/key variants from LLMs while keeping output strict
  const normalized = {
    score: Math.round(
      Math.max(0, Math.min(100, Number(parsed.score ?? parsed.atsScore ?? 0) || 0)),
    ),
    scoreReasons: Array.isArray(parsed.scoreReasons ?? parsed.score_reasons)
      ? ((parsed.scoreReasons ?? parsed.score_reasons) as unknown[]).filter(
          (x): x is string => typeof x === "string" && x.trim().length > 0,
        )
      : [],
    improvedSummary:
      typeof (parsed.improvedSummary ?? parsed.improved_summary) === "string"
        ? String(parsed.improvedSummary ?? parsed.improved_summary).trim()
        : "",
    improvedBullets: Array.isArray(parsed.improvedBullets ?? parsed.improved_bullets)
      ? ((parsed.improvedBullets ?? parsed.improved_bullets) as unknown[])
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const b = item as Record<string, unknown>;
            const original = typeof b.original === "string" ? b.original.trim() : "";
            const improved = typeof b.improved === "string" ? b.improved.trim() : "";
            if (!original || !improved) return null;
            return {
              id: typeof b.id === "string" ? b.id.trim() : "",
              original,
              improved,
              reason: typeof b.reason === "string" ? b.reason.trim() : "",
            };
          })
          .filter((x): x is ImprovedBullet => x !== null)
      : [],
    missingSections: Array.isArray(parsed.missingSections ?? parsed.missing_sections)
      ? ((parsed.missingSections ?? parsed.missing_sections) as unknown[]).filter(
          (x): x is string => typeof x === "string" && x.trim().length > 0,
        )
      : [],
    suggestedSkills: Array.isArray(parsed.suggestedSkills ?? parsed.suggested_skills)
      ? ((parsed.suggestedSkills ?? parsed.suggested_skills) as unknown[]).filter(
          (x): x is string => typeof x === "string" && x.trim().length > 0,
        )
      : [],
  };

  return AiImprovementSchema.parse(normalized);
}
