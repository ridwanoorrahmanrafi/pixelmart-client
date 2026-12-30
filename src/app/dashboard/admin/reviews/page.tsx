"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Star, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ReviewItem } from "@/types";

function AdminReviewsContent() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState<ReviewItem | null>(null);
  const [reason, setReason] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<ReviewItem[]>("/api/reviews/admin/all?limit=50", { auth: true });
      setReviews(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(); });
    return () => cancelAnimationFrame(id);
  }, []);

  const confirmDelete = async () => {
    if (!target || reason.trim().length < 5) return;
    try {
      await apiFetch(`/api/reviews/admin/${target.id}`, { method: "DELETE", auth: true, body: { reason } });
      toast.success("Review removed");
      setTarget(null);
      setReason("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove review.");
    }
  };

  return (
    <DashboardShell role="admin" title="Review Moderation" subtitle="Remove policy-violating reviews with a mandatory moderation reason">
      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : (
        <div className="pm-card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                <th className="p-4">Reviewer</th>
                <th className="p-4">Product</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Comment</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td className="p-4 font-semibold text-ink">{r.buyerName}</td>
                  <td className="p-4 text-xs text-ink-secondary">{r.productTitle}</td>
                  <td className="p-4 font-mono"><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />{r.rating}</span></td>
                  <td className="p-4 text-xs text-ink-secondary max-w-80">{r.comment}</td>
                  <td className="p-4 text-xs text-ink-secondary">{formatDate(r.createdAt)}</td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => { setTarget(r); setReason(""); }} className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-danger cursor-pointer">
                      <Trash2 className="h-3.5 w-3.5 inline" /> Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(target)} title="Remove Review (Reason Required)" onClose={() => setTarget(null)}>
        <div className="space-y-4">
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Minimum 5 characters explaining the policy violation..."
            className="pm-input"
          />
          <button
            type="button"
            disabled={reason.trim().length < 5}
            onClick={() => void confirmDelete()}
            className="rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white w-full disabled:opacity-50 cursor-pointer"
          >
            Confirm Removal
          </button>
        </div>
      </Modal>
    </DashboardShell>
  );
}

export default function AdminReviewsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminReviewsContent />
    </ProtectedRoute>
  );
}
