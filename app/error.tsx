"use client";
export default function ErrorView({ reset }: { reset: () => void }) {
  return (
    <div className="inner">
      <h1>Page unavailable.</h1>
      <button onClick={reset}>Try again ↗</button>
    </div>
  );
}
