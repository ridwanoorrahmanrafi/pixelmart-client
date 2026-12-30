"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <div className="pm-card max-w-md w-full p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-danger">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">Something went wrong</h1>
        <p className="text-sm text-ink-secondary">{error?.message || "An unexpected error occurred."}</p>
        <div className="flex justify-center gap-3 pt-2">
          <button type="button" onClick={reset} className="pm-btn-primary">
            <RefreshCw className="h-4 w-4" /> Try Again
          </button>
          <Link href="/" className="pm-btn-outline">Go Home</Link>
        </div>
      </div>
    </div>
  );
}
