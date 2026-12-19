import { NextResponse } from "next/server";
import { ImproveRequestSchema } from "@/lib/ai-types";
import { ProviderError, runImproveWithFallback } from "@/lib/ai-providers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const parsed = ImproveRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid request payload.";
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  // Never log resume text or API keys. Zero storage.
  try {
    const result = await runImproveWithFallback(parsed.data, {
      groqApiKey: process.env.GROQ_API_KEY,
      groqModel: process.env.GROQ_MODEL,
      geminiApiKey: process.env.GEMINI_API_KEY,
      geminiModel: process.env.GEMINI_MODEL,
    });

    return NextResponse.json(
      {
        ...result.data,
        provider: result.provider,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (err) {
    if (err instanceof ProviderError) {
      return NextResponse.json(
        {
          error: err.message,
          code: err.code,
        },
        {
          status: err.status,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    return NextResponse.json(
      {
        error: "An unexpected error occurred while analyzing the resume. Please retry.",
        code: "PROVIDER_ERROR",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
