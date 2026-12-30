"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PaymentLog } from "@/types";

function AdminPaymentsContent() {
  const [logs, setLogs] = useState<PaymentLog[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PaymentLog | null>(null);

  const load = async (q = search, st = status) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ limit: "50" });
      if (q) qs.set("search", q);
      if (st !== "all") qs.set("status", st);
      const res = await apiFetch<PaymentLog[]>(`/api/payments/admin/all?${qs.toString()}`, { auth: true });
      setLogs(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load("", status); });
    return () => cancelAnimationFrame(id);
  }, [status]);

  return (
    <DashboardShell role="admin" title="Payment Audit Log" subtitle="Separate non-sensitive Stripe verification records">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2.5">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Transaction ID..." className="pm-input max-w-sm" />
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
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Buyer</th>
                  <th className="p-4">Gateway</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Validated</th>
                  <th className="p-4 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.map((p) => (
                  <tr key={p.id} className="hover:bg-canvas/60">
                    <td className="p-4 font-mono text-xs font-bold text-ink">{p.transactionId}</td>
                    <td className="p-4 font-mono text-xs text-ink-secondary">{p.orderNumber}</td>
                    <td className="p-4 text-xs text-ink-secondary">{p.buyerEmail}</td>
                    <td className="p-4 font-mono text-xs uppercase">{p.gateway}</td>
                    <td className="p-4 font-mono font-bold">{formatCurrency(p.amount)}</td>
                    <td className="p-4"><StatusBadge status={p.status} /></td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(p.validatedAt)}</td>
                    <td className="p-4 text-right">
                      <button type="button" onClick={() => setSelected(p)} className="pm-btn-outline px-2.5 py-1 text-xs">Meta</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={Boolean(selected)} title="Sanitized Validation Metadata" onClose={() => setSelected(null)}>
        {selected && (
          <pre className="rounded-xl bg-ink text-slate-100 p-4 text-xs font-mono overflow-x-auto">
            {JSON.stringify(selected.validationMeta || {}, null, 2)}
          </pre>
        )}
      </Modal>
    </DashboardShell>
  );
}

export default function AdminPaymentsPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminPaymentsContent />
    </ProtectedRoute>
  );
}
