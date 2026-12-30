"use client";

import { useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Product, ReviewItem } from "@/types";

function SellerReviewsContent() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Product[]>("/api/products/seller/mine?limit=50", { auth: true })
      .then((res) => setProducts(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (productId) qs.set("productId", productId);
    if (rating) qs.set("rating", rating);
    Promise.resolve().then(() => { if (active) setLoading(true); });
    apiFetch<ReviewItem[]>(`/api/reviews/seller/mine?${qs.toString()}`, { auth: true })
      .then((res) => { if (active) setReviews(res.data || []); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [productId, rating]);

  return (
    <DashboardShell role="seller" title="Customer Reviews" subtitle="Read-only verified reviews across your published listings">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-3">
          <select value={productId} onChange={(e) => setProductId(e.target.value)} className="pm-input w-auto min-w-52">
            <option value="">All Products</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <select value={rating} onChange={(e) => setRating(e.target.value)} className="pm-input w-auto">
            <option value="">All Ratings</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
          </select>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : reviews.length === 0 ? (
          <div className="pm-card p-12 text-center text-sm text-ink-secondary">No matching reviews found.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <div key={r.id} className="pm-card p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">{r.productTitle}</p>
                    <p className="text-xs text-ink-muted">by {r.buyerName} · {formatDate(r.createdAt)}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-ink-secondary">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default function SellerReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerReviewsContent />
    </ProtectedRoute>
  );
}
