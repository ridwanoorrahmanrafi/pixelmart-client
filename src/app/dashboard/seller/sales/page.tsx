"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";

interface SaleRow {
  orderId: string;
  orderNumber: string;
  purchaseDate: string;
  buyerName: string;
  productTitle: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

function SellerSalesContent() {
  const [rows, setRows] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<SaleRow[]>("/api/orders/seller/sales?limit=50", { auth: true })
      .then((res) => setRows(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="seller" title="Sales" subtitle="Verified paid order items belonging to your studio">
      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : rows.length === 0 ? (
        <div className="pm-card p-12 text-center text-sm text-ink-secondary">No paid sales recorded yet.</div>
      ) : (
        <div className="pm-card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                <th className="p-4">Order ID</th>
                <th className="p-4">Product</th>
                <th className="p-4">Date</th>
                <th className="p-4">Qty</th>
                <th className="p-4">Gross Sale</th>
                <th className="p-4">Commission (10%)</th>
                <th className="p-4">Net Earnings (90%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r, i) => (
                <tr key={`${r.orderId}-${i}`} className="hover:bg-canvas/60">
                  <td className="p-4 font-mono text-xs font-bold text-ink">{r.orderNumber}</td>
                  <td className="p-4 font-medium text-ink">{r.productTitle}</td>
                  <td className="p-4 text-xs text-ink-secondary">{formatDate(r.purchaseDate)}</td>
                  <td className="p-4 font-mono">{r.quantity}</td>
                  <td className="p-4 font-mono">{formatCurrency(r.grossSale)}</td>
                  <td className="p-4 font-mono text-danger">−{formatCurrency(r.commission)}</td>
                  <td className="p-4 font-mono font-bold text-ok">{formatCurrency(r.netEarnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}

export default function SellerSalesPage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerSalesContent />
    </ProtectedRoute>
  );
}
