"use client";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { ItineraryView } from "@/components/itinerary-view";
import { TripChat } from "@/components/trip-chat";
import { Itinerary, MAX_DAYS, MONTHS, TripRequest } from "@/lib/itinerary";

type FieldName = keyof TripRequest;
type FieldErrors = Partial<Record<FieldName, string[]>>;

type PlanState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; itinerary: Itinerary; planId: number }
  | { status: "error"; message: string };

const EMPTY_FORM: Record<FieldName, string> = {
  region: "",
  month: "",
  days: "",
  travelers: "",
  budgetINR: "",
  interests: "",
};

const inputClass =
  "mt-1 w-full rounded-lg border border-white/20 bg-slate-950/50 px-3 py-2 text-white placeholder:text-white/35 focus-visible:outline-2 focus-visible:outline-amber-200 aria-invalid:border-rose-300";

/**
 * The trip form. Checks the answers in the browser first, then asks our
 * own /api/itinerary route for a plan. The API key stays on the server.
 */
export function TripForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [plan, setPlan] = useState<PlanState>({ status: "idle" });

  function update(name: FieldName, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = TripRequest.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return; // Nothing goes to Gemini until every field is valid.
    }
    setFieldErrors({});
    setPlan({ status: "loading" });

    try {
      const res = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      const itinerary = Itinerary.safeParse(data.itinerary);
      if (!res.ok || !itinerary.success) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setPlan({
          status: "error",
          message: data.error ?? "Something went wrong. Try again.",
        });
        return;
      }
      // A new planId gives the chat a new key, so it starts empty.
      setPlan({ status: "done", itinerary: itinerary.data, planId: Date.now() });
    } catch {
      setPlan({
        status: "error",
        message: "Couldn't reach the server. Is it running?",
      });
    }
  }

  function field(
    name: FieldName,
    label: string,
    input: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>,
  ) {
    const error = fieldErrors[name]?.[0];
    return (
      <label className="block text-sm font-medium text-white/80">
        {label}
        {input}
        {error && (
          <span id={`${name}-error`} className="mt-1 block text-xs text-rose-200">
            {error}
          </span>
        )}
      </label>
    );
  }

  const common = (name: FieldName) => ({
    name,
    value: form[name],
    "aria-invalid": Boolean(fieldErrors[name]),
    "aria-describedby": fieldErrors[name] ? `${name}-error` : undefined,
    className: inputClass,
  });

  const loading = plan.status === "loading";

  return (
    <div className="mt-10 text-left">
      <form
        onSubmit={submit}
        noValidate
        className="grid gap-4 rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          {field(
            "region",
            "Region or cities",
            <input
              {...common("region")}
              placeholder="Rajasthan"
              onChange={(e) => update("region", e.target.value)}
            />,
          )}
        </div>
        {field(
          "month",
          "Month",
          <select
            {...common("month")}
            onChange={(e) => update("month", e.target.value)}
          >
            <option value="">Choose a month (e.g. December)</option>
            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month}
              </option>
            ))}
          </select>,
        )}
        {field(
          "days",
          "Days",
          <input
            {...common("days")}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_DAYS}
            placeholder="7"
            onChange={(e) => update("days", e.target.value)}
          />,
        )}
        {field(
          "travelers",
          "Travelers",
          <input
            {...common("travelers")}
            placeholder="2 adults, 1 senior"
            onChange={(e) => update("travelers", e.target.value)}
          />,
        )}
        {field(
          "budgetINR",
          "Budget (INR)",
          <input
            {...common("budgetINR")}
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="150000"
            onChange={(e) => update("budgetINR", e.target.value)}
          />,
        )}
        <div className="sm:col-span-2">
          {field(
            "interests",
            "Interests",
            <input
              {...common("interests")}
              placeholder="Forts, food"
              onChange={(e) => update("interests", e.target.value)}
            />,
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-wait disabled:opacity-70 sm:col-span-2 sm:justify-self-center"
        >
          {loading ? "Planning your trip…" : "🗺️ Plan my trip"}
        </button>
      </form>

      <div aria-live="polite" className="mt-6">
        {plan.status === "error" && (
          <p className="rounded-xl border border-rose-300/30 bg-rose-950/50 p-4 text-sm text-rose-100 backdrop-blur-sm">
            {plan.message}
          </p>
        )}
        {plan.status === "done" && (
          <>
            <ItineraryView itinerary={plan.itinerary} />
            <TripChat key={plan.planId} itinerary={plan.itinerary} />
          </>
        )}
      </div>
    </div>
  );
}
