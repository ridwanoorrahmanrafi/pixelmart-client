"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Download, Eye, Loader2, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch, downloadProtectedFile } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { OrderRecord } from "@/types";

function PurchasesContent() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<OrderRecord | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<OrderRecord[]>("/api/orders/buyer/mine", { auth: true })
      .then((res) => setOrders(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleDownload = async (productId: string, name: string) => {
    setDownloadingId(productId);
    try {
      await downloadProtectedFile(productId, name);
      toast.success("Download started!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <DashboardShell role="buyer" title="My Purchases" subtitle="Order history, Stripe references, version updates, and private downloads">
      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : orders.length === 0 ? (
        <div className="pm-card p-12 text-center space-y-3">
          <p className="text-sm text-ink-secondary">You haven&apos;t purchased any digital assets yet.</p>
          <Link href="/explore" className="pm-btn-primary">Explore Marketplace</Link>
        </div>
      ) : (
        <div className="pm-card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
                <th className="p-4">Order ID</th>
                <th className="p-4">Purchase Date</th>
                <th className="p-4">Products</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Order</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-canvas/60">
                  <td className="p-4 font-mono text-xs font-bold text-ink">{o.orderNumber}</td>
                  <td className="p-4 text-xs text-ink-secondary">{formatDate(o.createdAt)}</td>
                  <td className="p-4 space-y-1">
                    {o.items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-2">
                        <span className="text-xs font-medium text-ink truncate max-w-52">{item.title}</span>
                        {item.hasUpdate && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-bold text-brand whitespace-nowrap">
                            <Sparkles className="h-2.5 w-2.5" /> v{item.latestVersion} update
                          </span>
                        )}
                      </div>
                    ))}
                  </td>
                  <td className="p-4 font-mono font-bold text-ink">{formatCurrency(o.finalAmount)}</td>
                  <td className="p-4"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="p-4"><StatusBadge status={o.orderStatus} /></td>
                  <td className="p-4 text-right">
                    <button type="button" onClick={() => setSelected(o)} className="pm-btn-outline px-3 py-1.5 text-xs">
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(selected)} title={`Order ${selected?.orderNumber || ""}`} onClose={() => setSelected(null)} maxWidth="max-w-xl">
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-canvas border border-line p-4 text-xs font-mono">
              <p><span className="text-ink-muted">Transaction:</span> <span className="font-bold text-ink">{selected.paymentRef}</span></p>
              <p><span className="text-ink-muted">Gateway:</span> <span className="font-bold text-ink uppercase">{selected.paymentGateway}</span></p>
              <p><span className="text-ink-muted">Subtotal:</span> {formatCurrency(selected.subtotal)}</p>
              <p><span className="text-ink-muted">Discount:</span> −{formatCurrency(selected.discountAmount)}</p>
              <p className="col-span-2 text-sm font-bold text-ink">Final Amount: {formatCurrency(selected.finalAmount)} {selected.currency}</p>
            </div>
            <div className="space-y-3">
              {selected.items.map((item) => (
                <div key={item.productId} className="rounded-xl border border-line p-3.5 flex items-center gap-3">
                  <img src={item.thumbnailUrl} alt={item.title} className="h-12 w-18 rounded-lg object-cover border border-line shrink-0" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="font-semibold text-ink truncate">{item.title}</p>
                    <p className="text-xs text-ink-muted font-mono">
                      Purchased v{item.purchasedVersion || "1.0.0"} · Latest v{item.latestVersion || "1.0.0"}
                    </p>
                    {item.hasUpdate && item.latestUpdateNote && (
                      <p className="text-xs text-brand font-medium">Update note: {item.latestUpdateNote}</p>
                    )}
                  </div>
                  {selected.paymentStatus === "paid" && (
                    <button
                      type="button"
                      disabled={downloadingId === item.productId}
                      onClick={() => void handleDownload(item.productId, `${item.slug}.${item.fileType.toLowerCase()}`)}
                      className="pm-btn-primary px-3 py-1.5 text-xs shrink-0"
                    >
                      {downloadingId === item.productId ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                      Download
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

export default function BuyerPurchasesPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <PurchasesContent />
    </ProtectedRoute>
  );
}
