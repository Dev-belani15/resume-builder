import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  findInventedNumbers,
  hasUnresolvedPlaceholders,
  maskText,
  restoreText,
} from "../src/lib/mask.ts";
import { parseResumeText } from "../src/lib/resume-text-parser.ts";
import { parseAiJson } from "../src/lib/ai-types.ts";
import {
  ProviderError,
  runImproveWithFallback,
} from "../src/lib/ai-providers.ts";
import {
  createEmptyResume,
  createSampleResume,
  isResumeEmpty,
  normalizeResumeData,
  resumeToPlainText,
} from "../src/lib/resume.ts";
import { generateResumeDocx } from "../src/lib/docx-export.ts";

describe("Privacy masking & round-trip restoration", () => {
  it("masks name, email, phone, and links and restores verbatim", () => {
    const raw = [
      "Maya Patel",
      "Full-Stack Engineer",
      "Email: maya.patel@example.com | Phone: +1 (415) 555-0148",
      "Links: https://linkedin.com/in/mayapatel-dev | https://github.com/mayapatel",
      "",
      "SUMMARY",
      "Maya Patel built resilient APIs in TypeScript and Node.js. Contact Maya at maya.patel@example.com.",
    ].join("\n");

    const { maskedText, map, counts } = maskText(raw, {
      name: "Maya Patel",
      email: "maya.patel@example.com",
      phone: "+1 (415) 555-0148",
      links: [
        "https://linkedin.com/in/mayapatel-dev",
        "https://github.com/mayapatel",
      ],
    });

    assert.ok(!maskedText.includes("Maya"), "First name must be masked");
    assert.ok(!maskedText.includes("Patel"), "Last name must be masked");
    assert.ok(!maskedText.includes("maya.patel@example.com"), "Email must be masked");
    assert.ok(!maskedText.includes("555-0148"), "Phone must be masked");
    assert.ok(!maskedText.includes("linkedin.com/in/mayapatel-dev"), "LinkedIn URL must be masked");
    assert.ok(!maskedText.includes("github.com/mayapatel"), "GitHub URL must be masked");
    assert.ok(counts.names >= 1);
    assert.ok(counts.emails >= 1);
    assert.ok(counts.phones >= 1);
    assert.ok(counts.links >= 2);
    assert.ok(hasUnresolvedPlaceholders(maskedText));

    const restored = restoreText(maskedText, map);
    assert.equal(restored, raw);
    assert.ok(!hasUnresolvedPlaceholders(restored));
  });

  it("masks PII detected purely via regex when no identity hints are passed", () => {
    const raw =
      "Reach me at alex.kim+work@company.io or +44 20 7946 0958 or https://github.com/alexkim.";
    const { maskedText, map } = maskText(raw);

    assert.ok(!maskedText.includes("alex.kim+work@company.io"));
    assert.ok(!maskedText.includes("7946 0958"));
    assert.ok(!maskedText.includes("github.com/alexkim"));
    assert.equal(restoreText(maskedText, map), raw);
  });

  it("detects invented numeric claims in AI suggestions", () => {
    const invented = findInventedNumbers(
      "Improved dashboard load performance by refactoring React components.",
      "Improved dashboard load performance by 45%, saving $120k annually.",
    );
    assert.ok(invented.includes("45%"));
    assert.ok(invented.includes("$120k"));

    const preserved = findInventedNumbers(
      "Cut API latency by 40% across 3 services.",
      "Reduced API latency by 40% across 3 backend services.",
    );
    assert.deepEqual(preserved, []);
  });
});

describe("Resume text section parser", () => {
  it("parses basics, summary, skills, experience, projects, education, and extras", () => {
    const sample = `
Jordan Lee
Senior Frontend Engineer
jordan.lee@example.com | (650) 555-0192 | Austin, TX | https://github.com/jordanlee

SUMMARY
Frontend engineer focused on React, TypeScript, and web accessibility.

SKILLS
Languages: TypeScript, JavaScript, HTML, CSS
Frameworks: React, Next.js, Tailwind CSS

EXPERIENCE
Senior Frontend Engineer | Acme Web | Austin, TX (Jan 2022 – Present)
- Built accessible design system components used across 4 products.
- Improved Core Web Vitals LCP by 35%.

PROJECTS
FocusGrid — React, TypeScript | https://github.com/jordanlee/focusgrid
- Built keyboard-first task board with localStorage persistence.

EDUCATION
University of Texas at Austin | B.S. Computer Science | 2016 – 2020
GPA: 3.8/4.0

CERTIFICATIONS
- Google UX Design Certificate
`;

    const parsed = parseResumeText(sample);
    assert.equal(parsed.basics.name, "Jordan Lee");
    assert.equal(parsed.basics.email, "jordan.lee@example.com");
    assert.equal(parsed.basics.phone, "(650) 555-0192");
    assert.equal(parsed.basics.location, "Austin, TX");
    assert.ok(parsed.basics.links.includes("https://github.com/jordanlee"));
    assert.ok(parsed.summary.includes("Frontend engineer focused on React"));
    assert.equal(parsed.skills.length, 2);
    assert.equal(parsed.skills[0].category, "Languages");
    assert.equal(parsed.experience.length, 1);
    assert.equal(parsed.experience[0].company, "Acme Web");
    assert.equal(parsed.experience[0].bullets.length, 2);
    assert.equal(parsed.projects.length, 1);
    assert.equal(parsed.projects[0].name, "FocusGrid");
    assert.equal(parsed.education.length, 1);
    assert.equal(parsed.education[0].years, "2016 – 2020");
    assert.equal(parsed.extras.length, 1);
  });
});

describe("AI JSON validation & Groq/Gemini fallback orchestration", () => {
  it("parses valid JSON wrapped in markdown fences", () => {
    const raw = "```json\n" + JSON.stringify({
      score: 78.4,
      scoreReasons: ["Clear structure", "Concise bullets"],
      improvedSummary: "Updated summary.",
      improvedBullets: [
        {
          id: "exp:1:0",
          original: "Worked on API.",
          improved: "Developed backend API endpoints.",
          reason: "Stronger verb.",
        },
      ],
      missingSections: ["Certifications"],
      suggestedSkills: ["Docker"],
    }) + "\n```";

    const parsed = parseAiJson(raw);
    assert.equal(parsed.score, 78);
    assert.equal(parsed.improvedBullets.length, 1);
    assert.equal(parsed.missingSections[0], "Certifications");
  });

  it("throws a clear MISSING_KEY error when no API keys are configured", async () => {
    await assert.rejects(
      () =>
        runImproveWithFallback(
          {
            maskedText: "{{NAME}} built TypeScript apps for 3 years with React and Node.js.",
            taskType: "analyze",
          },
          {},
        ),
      (err: unknown) =>
        err instanceof ProviderError &&
        err.code === "MISSING_KEY" &&
        err.status === 503,
    );
  });

  it("returns Groq result on success without calling Gemini", async () => {
    let calls = 0;
    const mockFetch: typeof fetch = async (input) => {
      calls += 1;
      assert.ok(String(input).includes("api.groq.com"));
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  score: 82,
                  scoreReasons: ["Good quantified impact"],
                  improvedSummary: "Polished summary",
                  improvedBullets: [],
                  missingSections: [],
                  suggestedSkills: ["Playwright"],
                }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const result = await runImproveWithFallback(
      {
        maskedText: "{{NAME}} developed web applications in Next.js and PostgreSQL.",
        taskType: "analyze",
      },
      { groqApiKey: "test-groq", geminiApiKey: "test-gemini", fetchFn: mockFetch },
    );

    assert.equal(calls, 1);
    assert.equal(result.provider, "groq");
    assert.equal(result.data.score, 82);
  });

  it("automatically falls back once to Gemini Flash-Lite when Groq returns 429", async () => {
    const calledUrls: string[] = [];
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      calledUrls.push(url);
      if (url.includes("api.groq.com")) {
        return new Response("Rate limited", { status: 429 });
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      score: 79,
                      scoreReasons: ["Solid experience section"],
                      improvedSummary: "Fallback improved summary",
                      improvedBullets: [],
                      missingSections: ["Projects"],
                      suggestedSkills: [],
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    };

    const result = await runImproveWithFallback(
      {
        maskedText: "{{NAME}} developed web applications in Next.js and PostgreSQL.",
        taskType: "analyze",
      },
      { groqApiKey: "test-groq", geminiApiKey: "test-gemini", fetchFn: mockFetch },
    );

    assert.equal(calledUrls.length, 2);
    assert.ok(calledUrls[0].includes("api.groq.com"));
    assert.ok(calledUrls[1].includes("generativelanguage.googleapis.com"));
    assert.equal(result.provider, "gemini");
    assert.equal(result.data.score, 79);
  });

  it("returns clear combined 429 error when both Groq and Gemini are rate-limited", async () => {
    const mockFetch: typeof fetch = async () =>
      new Response("Too many requests", { status: 429 });

    await assert.rejects(
      () =>
        runImproveWithFallback(
          {
            maskedText: "{{NAME}} developed web applications in Next.js and PostgreSQL.",
            taskType: "analyze",
          },
          { groqApiKey: "test-groq", geminiApiKey: "test-gemini", fetchFn: mockFetch },
        ),
      (err: unknown) =>
        err instanceof ProviderError &&
        err.code === "RATE_LIMITED" &&
        err.status === 429 &&
        /both ai providers/i.test(err.message),
    );
  });
});

describe("ResumeData helpers & browser DOCX export", () => {
  it("recognizes empty vs sample resume and serializes cleanly", () => {
    const empty = createEmptyResume();
    assert.equal(isResumeEmpty(empty), true);

    const sample = createSampleResume();
    assert.equal(isResumeEmpty(sample), false);

    const text = resumeToPlainText(sample);
    assert.ok(text.includes("SUMMARY"));
    assert.ok(text.includes("EXPERIENCE"));
    assert.ok(text.includes("PROJECTS"));
    assert.ok(text.includes("EDUCATION"));

    const normalized = normalizeResumeData({ basics: { name: "Alex" } });
    assert.equal(normalized.basics.name, "Alex");
    assert.deepEqual(normalized.experience, []);
  });

  it("generates a valid non-empty DOCX blob for both templates", async () => {
    const sample = createSampleResume();

    const cleanBlob = await generateResumeDocx(sample, "clean");
    assert.ok(cleanBlob.size > 2000, "Clean DOCX should be non-empty");
    const cleanHeader = new Uint8Array(await cleanBlob.slice(0, 2).arrayBuffer());
    assert.equal(cleanHeader[0], 0x50); // 'P'
    assert.equal(cleanHeader[1], 0x4b); // 'K'

    const detailedBlob = await generateResumeDocx(sample, "detailed");
    assert.ok(detailedBlob.size > 2000, "Detailed DOCX should be non-empty");
  });
});
