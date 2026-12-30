"use client";

import { useEffect, useState } from "react";
import { Eye, Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderRecord } from "@/types";

function AdminOrdersContent() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<OrderRecord | null>(null);

  const load = async (q = search, st = status) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ limit: "50" });
      if (q) qs.set("search", q);
      if (st !== "all") qs.set("status", st);
      const res = await apiFetch<OrderRecord[]>(`/api/orders/admin/all?${qs.toString()}`, { auth: true });
      setOrders(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load("", status); });
    return () => cancelAnimationFrame(id);
  }, [status]);

  return (
    <DashboardShell role="admin" title="Order Management" subtitle="Read-only order oversight — Admins cannot manually mark unverified orders as paid">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2.5">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Order ID or Buyer email..." className="pm-input max-w-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="pm-input w-auto">
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button type="button" onClick={() => void load(search, status)} className="pm-btn-primary text-xs">Search</button>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
        ) : (
          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Buyer</th>
                  <th className="p-4">Items</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-canvas/60">
                    <td className="p-4 font-mono text-xs font-bold">{o.orderNumber}</td>
                    <td className="p-4"><p className="text-xs font-semibold text-ink">{o.buyerName}</p><p className="text-[11px] text-ink-muted">{o.buyerEmail}</p></td>
                    <td className="p-4 text-xs text-ink-secondary">{o.items.length} asset(s)</td>
                    <td className="p-4 font-mono font-bold">{formatCurrency(o.finalAmount)}</td>
                    <td className="p-4"><StatusBadge status={o.orderStatus} /></td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(o.createdAt)}</td>
                    <td className="p-4 text-right">
                      <button type="button" onClick={() => setSelected(o)} className="pm-btn-outline px-2.5 py-1 text-xs"><Eye className="h-3.5 w-3.5" /> View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(selected)} title={`Order ${selected?.orderNumber || ""}`} onClose={() => setSelected(null)}>
        {selected && (
          <div className="space-y-3 text-sm">
            <p className="text-xs text-ink-muted font-mono">Buyer: {selected.buyerEmail} · Gateway: {selected.paymentGateway.toUpperCase()}</p>
            <div className="divide-y divide-line border-t border-b border-line">
              {selected.items.map((item) => (
                <div key={item.productId} className="py-2 flex justify-between gap-2 text-xs">
                  <span className="font-medium text-ink">{item.title} ({item.sellerName})</span>
                  <span className="font-mono font-bold">{formatCurrency(item.grossAmount)}</span>
                </div>
              ))}
            </div>
            <p className="text-right font-mono font-bold">Total: {formatCurrency(selected.finalAmount)} {selected.currency}</p>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminOrdersContent />
    </ProtectedRoute>
  );
}
