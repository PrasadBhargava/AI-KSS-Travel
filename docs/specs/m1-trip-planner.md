# Spec: Trip form and day-by-day itinerary

**Milestone:** M1 · **Status:** Approved

## 1. Why
As a traveller planning a trip in India, I want to fill in a short form about my trip, so that I get a realistic day-by-day itinerary I can read as cards.

## 2. Done when
<!-- Each line is something you can try in the browser. -->
- [ ] When I open the home page, I see a trip form with Region or cities, Month, Days, Travelers, Budget (INR) and Interests, with example hints (Rajasthan, December, 7, 2 adults and 1 senior, ₹1,50,000, Forts and food).
- [ ] When I submit the Rajasthan example, I see a trip title, a summary, one card per day (city, theme, morning, afternoon, evening, travel, estimated cost) and a list of tips.
- [ ] Every cost on the page is labelled as an estimate.
- [ ] When I leave a field empty, or Days isn't a whole number from 1 to 14, I see which field to fix, and nothing is sent to Gemini.
- [ ] When Gemini fails or the API key is missing, I see a friendly message, and the form keeps what I typed.

## 3. Not now
- Chatting about the trip (that's M2: `m2-trip-chat.md`)
- Saving, sharing or printing a trip
- Booking hotels, cars or flights
- Maps or photos

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `lib/prompts.ts` (new): your system prompt, word for word, as `TRAVEL_PLANNER_SYSTEM_PROMPT`.
  - `lib/itinerary.ts` (new): the Zod schemas below, plus their TypeScript types. No secrets, so the form and the server can both use them.
  - `app/api/itinerary/route.ts` (new): `POST`. Checks the form with `TripRequest`, then calls Gemini with structured output (`generateText` + `Output.object({ schema: Itinerary })`). Errors go through `lib/gemini-errors.ts`.
  - `components/trip-form.tsx` (new, `"use client"`): the form, the loading state, errors, and the result.
  - `components/itinerary-view.tsx` (new): the title, summary, day cards and tips. It doesn't need `"use client"` of its own.
  - `app/page.tsx`: the form takes the place of the "Coming soon" badge. The riddle button stays, and an M1 entry goes in the changelog.
  - `README.md`, plus the Commands section of `CLAUDE.md`, `AGENTS.md` and `GEMINI.md`: add `POST /api/itinerary`.
- **Data shapes:**
  - `TripRequest` = { region, month (January to December), days (whole number, 1–14), travelers, budgetINR (a positive number), interests }. Every text field is required and trimmed. Days stops at 14 so one reply stays small and fast.
  - `Itinerary` = { tripTitle, summary, days[]: { day, city, theme, morning, afternoon, evening, travel: { mode, from, to, hours }, estCostINR: { min, max } }, tips[] }: your shape, with the cost as a range (decision 2). Each field gets a short `.describe()` so Gemini knows what goes in it.
- **Model call:**
  - The system prompt is `TRAVEL_PLANNER_SYSTEM_PROMPT`. The user message lists the six form answers.
  - The form requires every field, so the prompt's "ask for anything missing" never comes up here.
  - The model is `GEMINI_MODEL` from `lib/model.ts` (currently `gemini-3.5-flash-lite`). See open question 3.
  - The reply is an `Itinerary`, checked by Zod. If Gemini's reply doesn't fit the schema, you see "Couldn't build a plan, try again."
- **Decisions (approved with the recommendations):**
  1. **Travel hours:** Gemini fills in `hours` for now, and cards show it as "about N h". *Known gap:* this breaks the rule that travel times come from `data/india-travel-times.json`, until that file exists.
  2. **Costs:** `estCostINR` is `{ min, max }`, shown as "₹4,000–6,000 (estimate)".
  3. **Model:** stays `GEMINI_MODEL` (`gemini-3.5-flash-lite`).

## 5. Tasks
<!-- Run `npm run build` after each task. -->
- [x] 1. Add `lib/prompts.ts` with the system prompt.
- [x] 2. Add the `TripRequest` and `Itinerary` schemas in `lib/itinerary.ts`.
- [x] 3. Add `POST /api/itinerary`: check the form, call Gemini with structured output, and return friendly errors.
- [x] 4. Add `components/itinerary-view.tsx`: title, summary, one card per day, and tips.
- [x] 5. Add `components/trip-form.tsx` and put it on the home page.
- [x] 6. Update the README, the Commands section of the three rule files, and the changelog.
- [ ] 7. Try the Rajasthan example in the browser (needs the API key in `.env.local`), and go through the Check list.

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes, apart from known gaps written down here
- [ ] `npm run lint` and `npm run build` pass
