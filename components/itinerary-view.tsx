import type { Itinerary } from "@/lib/itinerary";

type Day = Itinerary["days"][number];

const inr = (amount: number) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

/** "₹4,000–6,000 (estimate)", or one number if min and max match. */
function costRange({ min, max }: Day["estCostINR"]) {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  return low === high
    ? `${inr(low)} (estimate)`
    : `${inr(low)}–${Math.round(high).toLocaleString("en-IN")} (estimate)`;
}

function travelLine({ mode, from, to, hours }: Day["travel"]) {
  if (hours <= 0 || mode.trim().toLowerCase() === "none") {
    return "No long travel today";
  }
  return `${from} → ${to} by ${mode}, about ${hours} h`;
}

function DayCard({ day }: { day: Day }) {
  return (
    <li className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
          Day {day.day}
        </span>
        <span className="font-medium">{day.city}</span>
        <span className="text-sm text-white/60">{day.theme}</span>
      </p>
      <dl className="mt-3 grid gap-2 text-sm text-white/85 sm:grid-cols-[6rem_1fr]">
        <dt className="text-white/50">Morning</dt>
        <dd>{day.morning}</dd>
        <dt className="text-white/50">Afternoon</dt>
        <dd>{day.afternoon}</dd>
        <dt className="text-white/50">Evening</dt>
        <dd>{day.evening}</dd>
        <dt className="text-white/50">Travel</dt>
        <dd>{travelLine(day.travel)}</dd>
        <dt className="text-white/50">Cost</dt>
        <dd>{costRange(day.estCostINR)}</dd>
      </dl>
    </li>
  );
}

/** The whole plan: title, summary, one card per day, then tips. */
export function ItineraryView({ itinerary }: { itinerary: Itinerary }) {
  return (
    <section aria-labelledby="itinerary-title" className="text-left">
      <h2 id="itinerary-title" className="text-2xl font-semibold">
        {itinerary.tripTitle}
      </h2>
      <p className="mt-2 text-white/75">{itinerary.summary}</p>

      <ol className="mt-6 space-y-4">
        {itinerary.days.map((day) => (
          <DayCard key={day.day} day={day} />
        ))}
      </ol>

      {itinerary.tips.length > 0 && (
        <div className="mt-6 rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
          <h3 className="text-sm font-medium uppercase tracking-widest text-white/60">
            Tips
          </h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/85">
            {itinerary.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-xs text-white/50">
        Costs and travel times are rough estimates from Gemini. Check them
        before you book.
      </p>
    </section>
  );
}
