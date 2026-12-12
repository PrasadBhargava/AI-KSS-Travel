type ChangelogEntry = {
  milestone: string;
  title: string;
  changes: string[];
};

// Newest first. Add an entry here each time you finish a milestone.
const changelog: ChangelogEntry[] = [
  {
    milestone: "M0",
    title: "Placeholder app live",
    changes: [
      "Next.js, TypeScript and Tailwind starter, deployed on Vercel",
      "Gemini API key kept on the server, checked by /api/health",
      "Model ID set in one place: lib/model.ts",
      "Shared project rules for AI coding assistants",
    ],
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-xl text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-orange-600">
          AI Developers Workshop
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          India Trip Planner
        </h1>
        <p className="mt-4 text-lg text-foreground/70">
          A multi-agent assistant that plans realistic trips across India.
        </p>
        <p className="mt-10 inline-block rounded-full border border-foreground/15 px-5 py-2 text-sm">
          Coming soon: your trip planner
        </p>

        <section aria-labelledby="changelog" className="mt-16 text-left">
          <h2
            id="changelog"
            className="text-sm font-medium uppercase tracking-widest text-foreground/50"
          >
            Changelog
          </h2>
          <ol className="mt-4 space-y-4">
            {changelog.map((entry) => (
              <li
                key={entry.milestone}
                className="rounded-xl border border-foreground/10 p-5"
              >
                <p className="flex items-baseline gap-3">
                  <span className="rounded-md bg-orange-600/10 px-2 py-0.5 font-mono text-xs font-semibold text-orange-600">
                    {entry.milestone}
                  </span>
                  <span className="font-medium">{entry.title}</span>
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-foreground/70">
                  {entry.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
