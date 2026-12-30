"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Loader2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { OrderRecord, ReviewItem } from "@/types";

function BuyerReviewsContent() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ReviewItem | null>(null);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [revRes, ordRes] = await Promise.all([
        apiFetch<ReviewItem[]>("/api/reviews/buyer/mine", { auth: true }),
        apiFetch<OrderRecord[]>("/api/orders/buyer/mine", { auth: true }),
      ]);
      setReviews(revRes.data || []);
      setOrders((ordRes.data || []).filter((o) => o.paymentStatus === "paid"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void loadAll(); });
    return () => cancelAnimationFrame(id);
  }, []);

  const reviewedIds = new Set(reviews.map((r) => r.productId));
  const eligibleProducts = Array.from(
    new Map(
      orders.flatMap((o) => o.items).filter((i) => !reviewedIds.has(i.productId)).map((i) => [i.productId, i])
    ).values()
  );

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/api/reviews/${editing.id}`, { method: "PATCH", auth: true, body: { rating, comment } });
        toast.success("Review updated");
      } else {
        await apiFetch("/api/reviews", { method: "POST", auth: true, body: { productId, rating, comment } });
        toast.success("Review created");
      }
      setModalOpen(false);
      setEditing(null);
      setComment("");
      setRating(5);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save review.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE", auth: true });
      toast.success("Review deleted");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <DashboardShell role="buyer" title="My Reviews" subtitle="Create, edit, and delete reviews for verified purchases">
      <div className="space-y-6">
        {eligibleProducts.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setProductId(eligibleProducts[0].productId);
                setRating(5);
                setComment("");
                setModalOpen(true);
              }}
              className="pm-btn-primary text-xs"
            >
              <Plus className="h-4 w-4" /> Write a Review
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : reviews.length === 0 ? (
          <div className="pm-card p-12 text-center text-sm text-ink-secondary">
            No reviews submitted yet. Purchase a product to unlock verified reviews.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <div key={r.id} className="pm-card p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {r.productThumbnail && (
                      <img src={r.productThumbnail} alt={r.productTitle || ""} className="h-12 w-18 rounded-lg object-cover border border-line shrink-0" />
                    )}
                    <div className="min-w-0">
                      <Link href={`/products/${r.productSlug || r.productId}`} className="font-display text-sm font-bold text-ink hover:text-brand truncate block">
                        {r.productTitle}
                      </Link>
                      <p className="text-[11px] text-ink-muted">{formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 shrink-0">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-ink-secondary">{r.comment}</p>
                <div className="flex gap-3 pt-2 border-t border-line text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(r);
                      setProductId(r.productId);
                      setRating(r.rating);
                      setComment(r.comment);
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-brand hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(r.id)}
                    className="inline-flex items-center gap-1 font-semibold text-danger hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={modalOpen} title={editing ? "Edit Review" : "Write a Verified Review"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {!editing && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Purchased Product</label>
              <select required value={productId} onChange={(e) => setProductId(e.target.value)} className="pm-input">
                {eligibleProducts.map((p) => <option key={p.productId} value={p.productId}>{p.title}</option>)}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Rating</label>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} className="cursor-pointer">
                  <Star className={`h-6 w-6 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Comment</label>
            <textarea required minLength={5} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} className="pm-input" />
          </div>
          <button type="submit" disabled={saving} className="pm-btn-primary w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Review
          </button>
        </form>
      </Modal>
    </DashboardShell>
  );
}

export default function BuyerReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <BuyerReviewsContent />
    </ProtectedRoute>
  );
}
