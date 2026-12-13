# Spec: Chat about my itinerary

**Milestone:** M2 · **Status:** Approved

## 1. Why
As a traveller who has just got an itinerary, I want to ask follow-up questions about it, so that I can understand and adjust my trip without starting over.

## 2. Done when
<!-- Each line is something you can try in the browser. -->
- [ ] When an itinerary appears, I see a chat box below it. Before that, there's no chat.
- [ ] When I ask "Can we spend an extra day in Jodhpur?", the answer appears word by word and talks about my trip, not a generic one.
- [ ] While an answer is still arriving, I can't send another question, and I can press Stop.
- [ ] When I make a new itinerary, the chat starts empty.
- [ ] When Gemini fails or the API key is missing, I see a friendly message and can try again.

## 3. Not now
- The chat changing the itinerary cards (it only answers in text)
- Saving the chat between visits
- Chatting without an itinerary
- Tools, web search or live prices

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **New dependency:** `@ai-sdk/react`, which provides the `useChat` hook. It isn't installed yet, and the project rules only allow new packages when a spec asks for them, so this spec asks. Version 4.0.201 is the one built for the `ai` 7.1.5 you already have.
- **Files:**
  - `lib/prompts.ts`: add `CHAT_FOLLOW_UP_INSTRUCTIONS`. It tells the model that it's now answering questions about the itinerary that follows, to keep answers short, and to give a new day-by-day plan only when asked to change one. This matters because your system prompt says "Answer with a short day-by-day plan", which doesn't suit a quick question.
  - `app/api/chat/route.ts` (new): `POST`, using `streamText` with `GEMINI_MODEL`. The system message is `TRAVEL_PLANNER_SYSTEM_PROMPT`, then the follow-up instructions, then the current itinerary as JSON. The messages go through `convertToModelMessages`, and the reply goes back with `toUIMessageStreamResponse()`. A missing key returns a friendly 503. Errors during streaming go through `describeGeminiError`, so the raw error never reaches the browser.
  - `components/trip-chat.tsx` (new, `"use client"`): uses `useChat` with `DefaultChatTransport({ api: "/api/chat", body: { itinerary } })`. It lists the messages, has an input and a Send button, disables sending while an answer is arriving, has a Stop button, and shows errors with a "Try again" button.
  - `components/trip-form.tsx`: shows `<TripChat>` under the itinerary, keyed to each new itinerary so the chat resets.
  - `README.md`, plus the Commands section of the three rule files: add `POST /api/chat`. Add an M2 entry to the changelog.
- **Data shapes:** the request body is checked with Zod: `{ messages, itinerary: Itinerary }`. `messages` then goes through the SDK's `validateUIMessages`. Only the last 20 messages are sent, and each question is limited to 1,000 characters, so a long chat can't use up the quota.
- **Model call:** a streamed text answer with no schema. It's plain chat text, so there's nothing structured to check.
- **Why the browser sends the itinerary:** the app has no database, so the server can't remember the trip between requests. It checks the itinerary against the `Itinerary` schema before using it.

## 5. Tasks
<!-- Run `npm run build` after each task. Starts after M1 is Done. -->
- [x] 1. Install `@ai-sdk/react`.
- [x] 2. Add the follow-up instructions to `lib/prompts.ts`.
- [x] 3. Add `POST /api/chat`: check the body, stream the answer, and return friendly errors.
- [x] 4. Add `components/trip-chat.tsx` and show it under the itinerary.
- [x] 5. Update the README, the Commands section of the three rule files, and the changelog.
- [ ] 6. Try a follow-up question in the browser, and go through the Check list.

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes, apart from known gaps written down here
- [ ] `npm run lint` and `npm run build` pass
