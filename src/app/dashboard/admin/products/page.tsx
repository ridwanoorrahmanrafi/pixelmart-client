"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Archive, Check, Loader2, Trash2, X } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Product } from "@/types";

function AdminProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<Product | null>(null);
  const [reason, setReason] = useState("");

  const load = async (st = statusFilter) => {
    setLoading(true);
    try {
      const res = await apiFetch<Product[]>(`/api/products/admin/all?limit=50${st !== "all" ? `&status=${st}` : ""}`, { auth: true });
      setProducts(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(statusFilter); });
    return () => cancelAnimationFrame(id);
  }, [statusFilter]);

  const moderate = async (id: string, status: string, rejectionReason = "") => {
    try {
      await apiFetch(`/api/products/admin/${id}/moderate`, {
        method: "PATCH",
        auth: true,
        body: { status, rejectionReason },
      });
      toast.success(`Product marked ${status}`);
      setRejectTarget(null);
      setReason("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Moderation failed.");
    }
  };

  const remove = async (id: string) => {
    try {
      await apiFetch(`/api/products/admin/${id}`, { method: "DELETE", auth: true });
      toast.success("Product deleted");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <DashboardShell role="admin" title="Product Moderation" subtitle="Approve, reject (reason required), archive, or delete submissions">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {["all", "pending", "approved", "rejected", "archived"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                statusFilter === st ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-secondary hover:bg-surface-alt"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : (
          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Product</th>
                  <th className="p-4">Seller</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={p.thumbnailUrl} alt={p.title} className="h-10 w-16 rounded-lg object-cover border border-line shrink-0" />
                        <p className="font-semibold text-ink max-w-52 truncate">{p.title}</p>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-ink-secondary">{p.sellerName}</td>
                    <td className="p-4 text-xs text-ink-secondary">{p.categoryName}</td>
                    <td className="p-4 font-mono font-bold">{formatCurrency(p.effectivePrice)}</td>
                    <td className="p-4"><StatusBadge status={p.status || "pending"} /></td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(p.createdAt)}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1.5">
                        {p.status !== "approved" && (
                          <button type="button" onClick={() => void moderate(p.id, "approved")} className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-ok cursor-pointer" title="Approve"><Check className="h-3.5 w-3.5" /></button>
                        )}
                        <button type="button" onClick={() => { setRejectTarget(p); setReason(p.rejectionReason || ""); }} className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-danger cursor-pointer" title="Reject"><X className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => void moderate(p.id, "archived")} className="rounded-lg border border-line p-1.5 text-warn cursor-pointer" title="Archive"><Archive className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => void remove(p.id)} className="rounded-lg border border-line p-1.5 text-danger cursor-pointer" title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(rejectTarget)} title="Reject Product (Reason Required)" onClose={() => setRejectTarget(null)}>
        <div className="space-y-4">
          <p className="text-xs text-ink-secondary">This feedback will be displayed directly to {rejectTarget?.sellerName}.</p>
          <textarea
            required
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Minimum 5 characters explaining what needs improvement..."
            className="pm-input"
          />
          <button
            type="button"
            disabled={reason.trim().length < 5}
            onClick={() => rejectTarget && void moderate(rejectTarget.id, "rejected", reason)}
            className="rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white w-full disabled:opacity-50 cursor-pointer"
          >
            Confirm Rejection
          </button>
        </div>
      </Modal>
    </DashboardShell>
  );
}

export default function AdminProductsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminProductsContent />
    </ProtectedRoute>
  );
}
