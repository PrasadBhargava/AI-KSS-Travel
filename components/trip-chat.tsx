"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useState, type FormEvent } from "react";
import type { Itinerary } from "@/lib/itinerary";

const MAX_QUESTION_LENGTH = 1000;

/** Our routes reply with { error: "..." }; show that, not the raw JSON. */
function friendlyError(error: Error) {
  try {
    const parsed = JSON.parse(error.message);
    if (typeof parsed?.error === "string") return parsed.error;
  } catch {
    // Not JSON: it's already a message from the stream.
  }
  return error.message || "Something went wrong. Try again.";
}

const textOf = (message: UIMessage) =>
  message.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");

/**
 * Follow-up questions about one itinerary, streamed from /api/chat.
 * Give it a new `key` for each new itinerary so the chat starts empty.
 */
export function TripChat({ itinerary }: { itinerary: Itinerary }) {
  const [transport] = useState(
    () => new DefaultChatTransport({ api: "/api/chat", body: { itinerary } }),
  );
  const { messages, sendMessage, status, stop, error, regenerate } = useChat({
    transport,
  });
  const [input, setInput] = useState("");

  const busy = status === "submitted" || status === "streaming";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    sendMessage({ text });
    setInput("");
  }

  return (
    <section
      aria-labelledby="trip-chat-title"
      className="mt-8 rounded-xl border border-white/15 bg-slate-950/40 p-5 text-left backdrop-blur-sm"
    >
      <h3
        id="trip-chat-title"
        className="text-sm font-medium uppercase tracking-widest text-white/60"
      >
        Ask about your trip
      </h3>

      {messages.length > 0 && (
        <ol aria-live="polite" className="mt-4 space-y-3">
          {messages.map((message) => (
            <li
              key={message.id}
              className={
                message.role === "user"
                  ? "ml-8 rounded-lg bg-amber-300/15 px-3 py-2 text-sm text-amber-50"
                  : "mr-8 rounded-lg bg-white/5 px-3 py-2 text-sm text-white/90"
              }
            >
              <span className="sr-only">
                {message.role === "user" ? "You: " : "Planner: "}
              </span>
              <span className="whitespace-pre-wrap">{textOf(message)}</span>
            </li>
          ))}
        </ol>
      )}

      {status === "submitted" && (
        <p className="mt-3 text-xs text-white/50">Thinking…</p>
      )}

      {error && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border border-rose-300/30 bg-rose-950/50 p-3 text-sm text-rose-100">
          <span>{friendlyError(error)}</span>
          <button
            type="button"
            onClick={() => regenerate()}
            className="font-medium underline underline-offset-4 hover:text-white"
          >
            Try again
          </button>
        </div>
      )}

      <form onSubmit={submit} className="mt-4 flex gap-2">
        <label htmlFor="trip-chat-input" className="sr-only">
          Your question
        </label>
        <input
          id="trip-chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Can we spend an extra day in Jodhpur?"
          className="min-w-0 flex-1 rounded-lg border border-white/20 bg-slate-950/50 px-3 py-2 text-sm text-white placeholder:text-white/35 focus-visible:outline-2 focus-visible:outline-amber-200"
        />
        {busy ? (
          <button
            type="button"
            onClick={() => stop()}
            className="rounded-full border border-white/30 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:opacity-50"
          >
            Send
          </button>
        )}
      </form>
    </section>
  );
}
