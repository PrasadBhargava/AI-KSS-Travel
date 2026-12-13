import { google } from "@ai-sdk/google";
import { generateText, NoObjectGeneratedError, Output } from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { Itinerary, TripRequest } from "@/lib/itinerary";
import { GEMINI_MODEL } from "@/lib/model";
import { TRAVEL_PLANNER_SYSTEM_PROMPT } from "@/lib/prompts";

/**
 * POST /api/itinerary
 *
 * Takes the trip form, asks Gemini for a day-by-day plan, and returns it
 * as an Itinerary checked by Zod. Server-only: the key never leaves here.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = TripRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Some fields need fixing.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  const trip = parsed.data;
  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: Itinerary }),
      system: TRAVEL_PLANNER_SYSTEM_PROMPT,
      prompt: [
        "Plan this trip. Every detail you need is below, so don't ask questions.",
        `Region or cities: ${trip.region}`,
        `Month: ${trip.month}`,
        `Days: ${trip.days} (return exactly ${trip.days} days)`,
        `Travelers: ${trip.travelers}`,
        `Budget: ₹${trip.budgetINR.toLocaleString("en-IN")} for the whole trip`,
        `Interests: ${trip.interests}`,
        "Costs are estimates for the whole group. If you're unsure about something (opening days, road conditions), say so in the tips instead of guessing.",
      ].join("\n"),
    });
    return Response.json({ itinerary: output });
  } catch (error) {
    if (NoObjectGeneratedError.isInstance(error)) {
      return Response.json(
        { error: "Couldn't build a plan, try again." },
        { status: 502 },
      );
    }
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
