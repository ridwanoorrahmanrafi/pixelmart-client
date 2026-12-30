"use client";

import { useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { CouponRecord } from "@/types";

function AdminCouponsContent() {
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderAmount, setMinOrderAmount] = useState("20");
  const [maxDiscountAmount, setMaxDiscountAmount] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<CouponRecord[]>("/api/coupons/admin", { auth: true });
      setCoupons(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(); });
    return () => cancelAnimationFrame(id);
  }, []);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch("/api/coupons/admin", {
        method: "POST",
        auth: true,
        body: {
          code,
          description,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount),
          maxDiscountAmount: maxDiscountAmount ? Number(maxDiscountAmount) : null,
          usageLimit: usageLimit ? Number(usageLimit) : null,
          expiresAt: expiresAt || null,
        },
      });
      toast.success("Coupon created");
      setCode("");
      setDescription("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create coupon.");
    }
  };

  const toggle = async (c: CouponRecord) => {
    await apiFetch(`/api/coupons/admin/${c.code}`, { method: "PATCH", auth: true, body: { isActive: !c.isActive } });
    toast.success("Coupon updated");
    await load();
  };

  const remove = async (c: string) => {
    await apiFetch(`/api/coupons/admin/${c}`, { method: "DELETE", auth: true });
    toast.success("Coupon deleted");
    await load();
  };

  return (
    <DashboardShell role="admin" title="Coupons & Discounts" subtitle="Embedded inside Admin users.coupons[] to preserve the 6 core collections">
      <div className="space-y-6">
        <form onSubmit={create} className="pm-card p-6 grid gap-4 sm:grid-cols-4">
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CODE (e.g. LAUNCH20)" className="pm-input font-mono uppercase" />
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")} className="pm-input">
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed ($)</option>
          </select>
          <input type="number" step="0.01" required value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} placeholder="Value" className="pm-input" />
          <input type="number" step="0.01" value={minOrderAmount} onChange={(e) => setMinOrderAmount(e.target.value)} placeholder="Min Order ($)" className="pm-input" />
          <input type="number" step="0.01" value={maxDiscountAmount} onChange={(e) => setMaxDiscountAmount(e.target.value)} placeholder="Max Cap ($)" className="pm-input" />
          <input type="number" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} placeholder="Usage Limit" className="pm-input" />
          <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="pm-input" />
          <button type="submit" className="pm-btn-primary text-xs"><Plus className="h-4 w-4" /> Create Coupon</button>
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description (optional)" className="pm-input sm:col-span-4" />
        </form>

        {loading ? (
          <div className="py-16 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : (
          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Min Order</th>
                  <th className="p-4">Usage</th>
                  <th className="p-4">Expires</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {coupons.map((c) => (
                  <tr key={c.code}>
                    <td className="p-4 font-mono font-bold text-ink">{c.code}</td>
                    <td className="p-4 font-mono">{c.discountType === "percent" ? `${c.discountValue}%` : formatCurrency(c.discountValue)}</td>
                    <td className="p-4 font-mono">{formatCurrency(c.minOrderAmount)}</td>
                    <td className="p-4 font-mono">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(c.expiresAt)}</td>
                    <td className="p-4"><StatusBadge status={c.isActive ? "active" : "archived"} label={c.isActive ? "active" : "paused"} /></td>
                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => void toggle(c)} className="pm-btn-outline px-2.5 py-1 text-xs">{c.isActive ? "Pause" : "Activate"}</button>
                        <button type="button" onClick={() => void remove(c.code)} className="rounded-lg border border-line p-1.5 text-danger hover:bg-rose-50 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default function AdminCouponsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminCouponsContent />
    </ProtectedRoute>
  );
}
