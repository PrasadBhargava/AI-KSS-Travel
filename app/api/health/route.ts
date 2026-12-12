import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { connection } from "next/server";
import { GEMINI_MODEL } from "@/lib/model";

/**
 * GET /api/health
 *
 * Confirms the Gemini API key works by making one tiny model call.
 * Server-only: the key is read here and never sent to the browser.
 */
export async function GET() {
  // Run on every request, never at build time, so `npm run build`
  // passes without a key.
  await connection();

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json(
      {
        ok: false,
        model: GEMINI_MODEL,
        error:
          "GOOGLE_GENERATIVE_AI_API_KEY is not set. Add it to .env.local (laptop) or Vercel → Settings → Environment Variables, then restart or redeploy.",
      },
      { status: 503 },
    );
  }

  const started = Date.now();
  try {
    const { text } = await generateText({
      model: google(GEMINI_MODEL),
      prompt: "Reply with the single word: OK",
      maxOutputTokens: 5,
    });
    return Response.json({
      ok: true,
      model: GEMINI_MODEL,
      reply: text.trim(),
      latencyMs: Date.now() - started,
    });
  } catch (error) {
    // Report only the status code, never the raw error, which may
    // echo request details.
    const status =
      typeof error === "object" && error !== null && "statusCode" in error
        ? Number((error as { statusCode?: number }).statusCode)
        : undefined;
    return Response.json(
      {
        ok: false,
        model: GEMINI_MODEL,
        error:
          status === 400 || status === 401 || status === 403
            ? "Gemini rejected the API key. Check it in Google AI Studio and paste it again."
            : status === 429
              ? "Gemini rate limit or quota reached. Wait a minute and try again."
              : `Gemini call failed${status ? ` (HTTP ${status})` : ""}.`,
      },
      { status: 502 },
    );
  }
}
