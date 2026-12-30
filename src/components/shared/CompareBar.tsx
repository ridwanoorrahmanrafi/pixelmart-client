"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Scale, X } from "lucide-react";
import { useCompare } from "@/components/providers/AppProviders";

export function CompareBar() {
  const { items, removeFromCompare, clearCompare } = useCompare();

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-slate-700 bg-ink text-white px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2 min-w-0 overflow-x-auto">
            <Scale className="h-4 w-4 text-blue-400 shrink-0" />
            <span className="text-xs font-semibold whitespace-nowrap">Compare ({items.length}/3):</span>
            {items.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium whitespace-nowrap"
              >
                <span className="max-w-24 truncate">{p.title}</span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(p.id)}
                  aria-label={`Remove ${p.title}`}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              Clear
            </button>
            <Link
              href={`/compare?ids=${items.map((p) => p.id).join(",")}`}
              className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
            >
              Compare Now
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
