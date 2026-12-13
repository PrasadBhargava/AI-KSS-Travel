import { z } from "zod";

/**
 * Shapes shared by the trip form (browser) and the itinerary route
 * (server). Nothing secret lives here.
 */

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MAX_DAYS = 14;

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required`).max(200, `${label} is too long`);

/** What the traveller fills in on the form. */
export const TripRequest = z.object({
  region: requiredText("Region or cities"),
  month: z.enum(MONTHS, { error: "Pick a month" }),
  days: z.coerce
    .number({ error: "Days must be a number" })
    .int("Days must be a whole number")
    .min(1, "Days must be at least 1")
    .max(MAX_DAYS, `Days can be at most ${MAX_DAYS}`),
  travelers: requiredText("Travelers"),
  budgetINR: z.coerce
    .number({ error: "Budget must be a number" })
    .positive("Budget must be more than 0"),
  interests: requiredText("Interests"),
});
export type TripRequest = z.infer<typeof TripRequest>;

/** The plan Gemini returns, checked before it reaches the page. */
export const Itinerary = z.object({
  tripTitle: z.string().describe("A short, friendly title for the trip"),
  summary: z
    .string()
    .describe("Two or three sentences on the route, pace and season"),
  days: z
    .array(
      z.object({
        day: z.number().int().describe("Day number, starting at 1"),
        city: z.string().describe("Where the traveller sleeps that night"),
        theme: z.string().describe("A few words on what the day is about"),
        morning: z.string().describe("Morning plan, one or two sentences"),
        afternoon: z.string().describe("Afternoon plan, one or two sentences"),
        evening: z.string().describe("Evening plan, one or two sentences"),
        travel: z
          .object({
            mode: z
              .string()
              .describe('How they travel that day, e.g. "car", "train", "none"'),
            from: z.string().describe("Where the day's travel starts"),
            to: z.string().describe("Where the day's travel ends"),
            hours: z
              .number()
              .describe("Approximate travel hours that day; 0 if no travel"),
          })
          .describe("The day's main journey"),
        estCostINR: z
          .object({
            min: z.number().describe("Low end of the day's estimated cost in INR"),
            max: z.number().describe("High end of the day's estimated cost in INR"),
          })
          .describe("Estimated cost range for the day for the whole group, in INR"),
      }),
    )
    .describe("One entry per day, in order"),
  tips: z.array(z.string()).describe("Three to six practical tips"),
});
export type Itinerary = z.infer<typeof Itinerary>;
