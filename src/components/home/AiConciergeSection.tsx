"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Loader2, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, getEffectivePrice } from "@/lib/utils";
import type { Product } from "@/types";

interface AiResult {
  query: string;
  summary: string;
  model?: string;
  recommendations: { product: Product; reason: string; matchScore: number }[];
}

const PROMPTS = [
  "Figma dashboard UI kit for a SaaS startup",
  "Full-stack Next.js and Express boilerplate",
  "Investor pitch deck for a seed round",
  "Backend architecture and security handbook",
];

export function AiConciergeSection() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AiResult | null>(null);

  const runSearch = async (text: string) => {
    const clean = text.trim();
    if (clean.length < 3) {
      setError("Describe your project in at least 3 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<AiResult>("/api/ai/recommend", {
        method: "POST",
        body: { query: clean },
      });
      setResult(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate recommendations right now.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-line bg-ink text-white p-6 sm:p-10 lg:p-12 overflow-hidden relative">
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="relative space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-200">
              <Sparkles className="h-3.5 w-3.5" /> Gemini AI Product Concierge
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Describe what you&apos;re building — get matched assets
            </h2>
            <p className="text-sm text-slate-300">
              Our backend queries Google Gemini against the live approved MongoDB catalog to recommend real products tailored to your stack and goal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Modern SaaS landing template + Figma UI kit under $60"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white placeholder:text-slate-400 outline-none focus:border-blue-400"
            />
            <button type="submit" disabled={loading} className="pm-btn-primary px-6 py-3 shrink-0">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Matching...</> : <><Sparkles className="h-4 w-4" /> Ask AI</>}
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {PROMPTS.map((p) => (
              <button
                key={p}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(p);
                  void runSearch(p);
                }}
                className="rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs text-slate-200 hover:border-blue-400 hover:text-white transition-colors cursor-pointer"
              >
                {p}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 pt-2">
              <p className="text-sm text-blue-100">{result.summary}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {result.recommendations.map(({ product, reason, matchScore }) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug || product.id}`}
                    className="rounded-2xl border border-slate-700 bg-slate-900/80 hover:border-blue-400 p-3.5 flex flex-col gap-3 transition-colors"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-800">
                      <img src={product.thumbnailUrl} alt={product.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-emerald-400 font-bold">{matchScore}% match</span>
                      <span className="text-slate-300">{formatCurrency(getEffectivePrice(product.price, product.discountPrice))}</span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-white line-clamp-1">{product.title}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2">{reason}</p>
                    <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-300">
                      View asset <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
