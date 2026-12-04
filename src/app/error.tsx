"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="wrap py-20">
      <h1 className="text-4xl sm:text-5xl">This page could not be loaded</h1>
      <p className="mt-5 text-lg">The booking system did not respond. Nothing you saved earlier is lost.</p>
      <button type="button" onClick={() => retry()} className="btn btn-primary mt-8">Try again</button>
    </main>
  );
}
