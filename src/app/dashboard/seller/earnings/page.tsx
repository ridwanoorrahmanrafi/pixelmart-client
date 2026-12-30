"use client";

import { useEffect, useState } from "react";
import { Loader2, Percent, TrendingUp, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";

interface EarningsSummary {
  totalGross: number;
  totalCommission: number;
  totalNet: number;
  totalUnits: number;
}
interface EarningRow {
  orderNumber: string;
  productTitle: string;
  purchaseDate: string;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

function SellerEarningsContent() {
  const [summary, setSummary] = useState<EarningsSummary>({ totalGross: 0, totalCommission: 0, totalNet: 0, totalUnits: 0 });
  const [rows, setRows] = useState<EarningRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<EarningRow[]>("/api/orders/seller/sales?limit=50", { auth: true })
      .then((res) => {
        setRows(res.data || []);
        const meta = res.meta as { summary?: EarningsSummary } | undefined;
        if (meta?.summary) setSummary(meta.summary);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="seller" title="Earnings (90% Split)" subtitle="Transparent commission reporting from verified paid orders">
      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="pm-card p-6 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted inline-flex items-center gap-1.5"><TrendingUp className="h-4 w-4 text-brand" /> Total Gross Sales</p>
              <p className="font-mono text-3xl font-bold text-ink">{formatCurrency(summary.totalGross)}</p>
            </div>
            <div className="pm-card p-6 space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted inline-flex items-center gap-1.5"><Percent className="h-4 w-4 text-danger" /> Platform Commission (10%)</p>
              <p className="font-mono text-3xl font-bold text-danger">−{formatCurrency(summary.totalCommission)}</p>
            </div>
            <div className="pm-card p-6 space-y-1.5 border-emerald-200 bg-emerald-50/40">
              <p className="text-xs font-semibold uppercase tracking-wider text-ok inline-flex items-center gap-1.5"><Wallet className="h-4 w-4" /> Estimated Net Earnings (90%)</p>
              <p className="font-mono text-3xl font-bold text-ok">{formatCurrency(summary.totalNet)}</p>
            </div>
          </div>

          <div className="pm-card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                  <th className="p-4">Order</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Gross</th>
                  <th className="p-4">Fee (10%)</th>
                  <th className="p-4">Net (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r, i) => (
                  <tr key={`${r.orderNumber}-${i}`}>
                    <td className="p-4 font-mono text-xs font-bold">{r.orderNumber}</td>
                    <td className="p-4">{r.productTitle}</td>
                    <td className="p-4 text-xs text-ink-secondary">{formatDate(r.purchaseDate)}</td>
                    <td className="p-4 font-mono">{formatCurrency(r.grossSale)}</td>
                    <td className="p-4 font-mono text-danger">−{formatCurrency(r.commission)}</td>
                    <td className="p-4 font-mono font-bold text-ok">{formatCurrency(r.netEarnings)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function SellerEarningsPage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerEarningsContent />
    </ProtectedRoute>
  );
}
