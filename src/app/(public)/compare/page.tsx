"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, Scale, Star, Trash2 } from "lucide-react";
import { useCompare } from "@/components/providers/AppProviders";
import { apiFetch } from "@/lib/api";
import { formatCurrency, getEffectivePrice } from "@/lib/utils";
import type { Product } from "@/types";

function CompareContent() {
  const params = useSearchParams();
  const { items: localItems, removeFromCompare, clearCompare } = useCompare();
  const idsParam = params.get("ids") || "";
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const ids = idsParam || localItems.map((i) => i.id).join(",");
    if (!ids) {
      Promise.resolve().then(() => setProducts([]));
      return;
    }
    apiFetch<Product[]>(`/api/products/compare?ids=${encodeURIComponent(ids)}`)
      .then((res) => setProducts(res.data || []))
      .catch(() => setProducts(localItems));
  }, [idsParam, localItems]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Side-by-Side</p>
          <h1 className="pm-section-heading text-3xl mt-1">Compare Digital Products</h1>
        </div>
        {products.length > 0 && (
          <button type="button" onClick={clearCompare} className="pm-btn-outline text-xs">
            <Trash2 className="h-3.5 w-3.5" /> Clear All
          </button>
        )}
      </div>

      {products.length === 0 ? (
        <div className="pm-card p-12 text-center space-y-3">
          <Scale className="h-10 w-10 text-ink-muted mx-auto" />
          <h2 className="font-display text-xl font-bold text-ink">No products selected</h2>
          <p className="text-sm text-ink-secondary">Click the scale icon on up to 3 products to compare them side by side.</p>
          <Link href="/explore" className="pm-btn-primary mt-2">Explore Products</Link>
        </div>
      ) : (
        <div className="pm-card overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="p-4 text-xs font-semibold uppercase tracking-wider text-ink-muted w-40">Spec</th>
                {products.map((p) => (
                  <th key={p.id} className="p-4 align-top">
                    <div className="space-y-2">
                      <div className="aspect-[16/10] w-full max-w-60 overflow-hidden rounded-xl border border-line bg-surface-alt">
                        <img src={p.thumbnailUrl} alt={p.title} className="h-full w-full object-cover" />
                      </div>
                      <Link href={`/products/${p.slug || p.id}`} className="font-display text-base font-bold text-ink hover:text-brand block">
                        {p.title}
                      </Link>
                      <button type="button" onClick={() => removeFromCompare(p.id)} className="text-xs text-danger hover:underline cursor-pointer">
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              <tr><td className="p-4 font-semibold text-ink-muted">Price</td>{products.map((p) => <td key={p.id} className="p-4 font-mono font-bold text-ink">{formatCurrency(getEffectivePrice(p.price, p.discountPrice))}</td>)}</tr>
              <tr><td className="p-4 font-semibold text-ink-muted">Category</td>{products.map((p) => <td key={p.id} className="p-4">{p.categoryName}</td>)}</tr>
              <tr><td className="p-4 font-semibold text-ink-muted">Format / Size</td>{products.map((p) => <td key={p.id} className="p-4 font-mono">{p.fileType} · {p.fileSize || "—"}</td>)}</tr>
              <tr><td className="p-4 font-semibold text-ink-muted">Rating</td>{products.map((p) => <td key={p.id} className="p-4 font-mono"><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{(p.ratingAvg || 0).toFixed(1)} ({p.ratingCount || 0})</span></td>)}</tr>
              <tr><td className="p-4 font-semibold text-ink-muted">Sales</td>{products.map((p) => <td key={p.id} className="p-4 font-mono">{p.totalSales || 0}</td>)}</tr>
              <tr><td className="p-4 font-semibold text-ink-muted">Creator</td>{products.map((p) => <td key={p.id} className="p-4"><span className="inline-flex items-center gap-1">{p.sellerName}{p.sellerVerified && <BadgeCheck className="h-3.5 w-3.5 text-brand" />}</span></td>)}</tr>
              <tr><td className="p-4 font-semibold text-ink-muted">Version</td>{products.map((p) => <td key={p.id} className="p-4 font-mono">v{p.version || "1.0.0"}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading...</div>}>
      <CompareContent />
    </Suspense>
  );
}
