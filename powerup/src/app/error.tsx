"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl font-semibold text-emerald-950">This page did not load</h1>
      <p className="mt-2 text-slate-700">Check your internet connection and try again. If it keeps happening, contact support.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-lg bg-emerald-900 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800">
        Try again
      </button>
    </div>
  );
}
