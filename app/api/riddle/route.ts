import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

/** The shape Gemini must reply with: the riddle and its answer, kept apart. */
const riddleSchema = z.object({
  riddle: z.string().describe("The riddle itself, without the answer"),
  answer: z.string().describe("The answer, a few words at most"),
});

/**
 * POST /api/riddle
 *
 * Asks Gemini for one short riddle about India: a fun way to check the
 * connection from the landing page. POST, so it only runs when someone
 * clicks the button (never on prefetch or at build time).
 */
export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: riddleSchema }),
      system:
        "You are a friendly puzzle master. Write one short, clean, family-friendly riddle about India: its places, food, festivals, animals or travel. Pick a different subject each time. The riddle is two to four short lines and must not give the answer away.",
      prompt: "Tell me a riddle.",
      maxOutputTokens: 200,
    });
    return Response.json({ ...output, model: GEMINI_MODEL });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
