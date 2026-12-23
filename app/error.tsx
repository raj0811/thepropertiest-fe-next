"use client";

export default function Error({ reset }: { reset: () => void }) {
  return (
    <main className="wrap min-h-[70vh] pt-32">
      <h1 className="text-4xl">This home couldn’t be loaded</h1>
      <p className="mt-3">The listing service is unreachable right now.</p>
      <button onClick={reset} className="btn mt-6">Try again</button>
    </main>
  );
}
