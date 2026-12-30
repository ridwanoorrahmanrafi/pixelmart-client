"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Archive, Loader2, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Product } from "@/types";

function SellerProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [version, setVersion] = useState("");
  const [updateNote, setUpdateNote] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Product[]>("/api/products/seller/mine?limit=50", { auth: true });
      setProducts(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(); });
    return () => cancelAnimationFrame(id);
  }, []);

  const openEdit = (p: Product) => {
    setEditing(p);
    setTitle(p.title);
    setPrice(String(p.price));
    setDiscountPrice(p.discountPrice ? String(p.discountPrice) : "");
    setVersion(p.version || "1.0.0");
    setUpdateNote("");
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await apiFetch(`/api/products/seller/${editing.id}`, {
        method: "PATCH",
        auth: true,
        body: { title, price, discountPrice: discountPrice || null, version, updateNote },
      });
      toast.success("Product updated (meaningful edits return to Pending for review).");
      setEditing(null);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id: string, mode: "archive" | "delete") => {
    try {
      await apiFetch(`/api/products/seller/${id}?mode=${mode}`, { method: "DELETE", auth: true });
      toast.success(mode === "delete" ? "Product deleted" : "Product archived");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    }
  };

  return (
    <DashboardShell role="seller" title="My Products" subtitle="Manage your submitted assets, Admin feedback, and version updates">
      <div className="space-y-5">
        <div className="flex justify-end">
          <Link href="/dashboard/seller/products/add" className="pm-btn-primary text-xs">
            <PlusCircle className="h-4 w-4" /> Add Product
          </Link>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : (
          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Sales</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={p.thumbnailUrl} alt={p.title} className="h-10 w-16 rounded-lg object-cover border border-line shrink-0" />
                        <div className="min-w-0">
                          <Link href={`/products/${p.slug || p.id}`} className="font-semibold text-ink hover:text-brand truncate block max-w-52">{p.title}</Link>
                          <p className="font-mono text-[11px] text-ink-muted">v{p.version || "1.0.0"} · {p.fileType}</p>
                          {p.status === "rejected" && p.rejectionReason && (
                            <p className="text-[11px] text-danger mt-0.5 max-w-64">Reason: {p.rejectionReason}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-ink-secondary">{p.categoryName}</td>
                    <td className="p-4 font-mono font-bold text-ink">{formatCurrency(p.effectivePrice)}</td>
                    <td className="p-4 font-mono">{p.totalSales}</td>
                    <td className="p-4 font-mono">{(p.ratingAvg || 0).toFixed(1)}</td>
                    <td className="p-4"><StatusBadge status={p.status || "pending"} /></td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(p.createdAt)}</td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => openEdit(p)} className="rounded-lg border border-line p-1.5 hover:bg-surface-alt cursor-pointer" title="Edit / Release update"><Pencil className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => void handleRemove(p.id, "archive")} className="rounded-lg border border-line p-1.5 hover:bg-amber-50 text-warn cursor-pointer" title="Archive"><Archive className="h-3.5 w-3.5" /></button>
                        {(p.totalSales || 0) === 0 && (
                          <button type="button" onClick={() => void handleRemove(p.id, "delete")} className="rounded-lg border border-line p-1.5 hover:bg-rose-50 text-danger cursor-pointer" title="Delete"><Trash2 className="h-3.5 w-3.5" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(editing)} title="Update Product & Release Version" onClose={() => setEditing(null)}>
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Title</label><input required value={title} onChange={(e) => setTitle(e.target.value)} className="pm-input" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Regular Price ($)</label><input type="number" step="0.01" required value={price} onChange={(e) => setPrice(e.target.value)} className="pm-input" /></div>
            <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Discount Price ($)</label><input type="number" step="0.01" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} className="pm-input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">New Version</label><input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="1.1.0" className="pm-input font-mono" /></div>
            <div className="space-y-1.5"><label className="text-xs font-semibold text-ink">Update Note (notifies buyers)</label><input value={updateNote} onChange={(e) => setUpdateNote(e.target.value)} placeholder="Added dark mode tokens" className="pm-input" /></div>
          </div>
          <button type="submit" disabled={saving} className="pm-btn-primary w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save Update
          </button>
        </form>
      </Modal>
    </DashboardShell>
  );
}

export default function SellerProductsPage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerProductsContent />
    </ProtectedRoute>
  );
}
