import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

/**
 * POST /api/joke
 *
 * Asks Gemini for one short travel joke: a fun way to check the
 * connection from the landing page. POST, so it only runs when someone
 * clicks the button (never on prefetch or at build time).
 */
export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  try {
    const { text } = await generateText({
      model: google(GEMINI_MODEL),
      system:
        "You are a friendly comedian. Reply with one short, clean, family-friendly joke about travelling in India. Two sentences at most. No preamble.",
      prompt: "Tell me a joke.",
      maxOutputTokens: 120,
    });
    return Response.json({ joke: text.trim(), model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
