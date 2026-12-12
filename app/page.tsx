export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="max-w-xl text-center">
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
      </div>
    </main>
  );
}
