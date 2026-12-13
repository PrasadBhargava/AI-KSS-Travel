# Spec: Trip planner with dates and places to see

**Milestone:** M1 · **Status:** Draft

## 1. Why
As a traveller, I want to enter where I start, when I leave, the stops I'll visit in order and the fewest days I want at each, so that I get a table of when I arrive at and leave each stop, with things to see there.

## 2. Done when
<!-- Each line is something you can try in the browser. -->
- [ ] When I open the home page, I see a form for start point, start date, stops in order (with how I travel to each), the fewest nights at each stop, and how I get home.
- [ ] When I plan Bengaluru Airport → Agumbe → Udupi → Mangaluru by car, flying home to Bengaluru, starting 1 Jan 2027 with at least 3 nights per stop, I see a table with the arrival date, departure date and number of nights at each stop, and no stop has fewer than 3 nights.
- [ ] Each row of the table lists a few places of interest at that stop.
- [ ] When the travel time for a leg isn't in `data/india-travel-times.json`, I see which leg is missing instead of a made-up time.
- [ ] When Gemini fails or the API key is missing, I see a friendly message, and the form keeps what I typed.

## 3. Not now
- Saving, sharing or printing a trip
- Booking hotels, cars or flights, or showing prices
- Maps, routes or photos
- Changing the order of stops to make the trip shorter
- Editing the table after it's made

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:** <what's added or changed>
- **Data shapes:** <Zod schemas for inputs and model output>
- **Model call:** <what the prompt asks for, and the shape of the reply>

## 5. Tasks
- [ ] <small step that can be reviewed on its own>
- [ ] <next step>

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [ ] `npm run lint` and `npm run build` pass
