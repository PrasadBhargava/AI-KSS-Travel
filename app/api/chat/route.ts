import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  streamText,
  validateUIMessages,
  type UIMessage,
} from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { Itinerary } from "@/lib/itinerary";
import { GEMINI_MODEL } from "@/lib/model";
import {
  CHAT_FOLLOW_UP_INSTRUCTIONS,
  TRAVEL_PLANNER_SYSTEM_PROMPT,
} from "@/lib/prompts";

/** Limits that keep one chat from using up the Gemini quota. */
const MAX_MESSAGES = 20;
const MAX_QUESTION_LENGTH = 1000;

/** What the chat box sends: the conversation plus the current plan. */
const ChatRequest = z.object({
  messages: z.array(z.unknown()).min(1),
  itinerary: Itinerary,
});

const textOf = (message: UIMessage) =>
  message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");

/**
 * POST /api/chat
 *
 * Streams Gemini's answers to follow-up questions about the traveler's
 * itinerary. Server-only: the key never leaves here.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = ChatRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "The chat request wasn't valid. Reload the page and try again." },
      { status: 400 },
    );
  }

  let messages: UIMessage[];
  try {
    messages = await validateUIMessages({
      messages: parsed.data.messages.slice(-MAX_MESSAGES),
    });
  } catch {
    return Response.json(
      { error: "The chat request wasn't valid. Reload the page and try again." },
      { status: 400 },
    );
  }

  const latest = messages.at(-1);
  if (latest?.role === "user" && textOf(latest).length > MAX_QUESTION_LENGTH) {
    return Response.json(
      { error: `Keep questions under ${MAX_QUESTION_LENGTH} characters.` },
      { status: 400 },
    );
  }

  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const result = streamText({
    model: google(GEMINI_MODEL),
    system: [
      TRAVEL_PLANNER_SYSTEM_PROMPT,
      CHAT_FOLLOW_UP_INSTRUCTIONS,
      JSON.stringify(parsed.data.itinerary),
    ].join("\n\n"),
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse({ onError: describeGeminiError });
}
