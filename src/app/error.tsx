"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // In production, replace with a real error-tracking call (Sentry, etc.).
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <span className="text-4xl">⚠️</span>
      <h1 className="text-2xl font-semibold text-ink">Something went wrong</h1>
      <p className="max-w-sm text-sm text-ink-muted">
        We hit an unexpected error. You can try again, or head back to the dashboard.
      </p>
      <Button className="mt-2" onClick={() => reset()}>
        Try again
      </Button>
    </main>
  );
}
