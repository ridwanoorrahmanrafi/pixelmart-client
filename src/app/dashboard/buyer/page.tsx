"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Loader2, MessageSquareText, ShoppingBag, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";

interface BuyerOverview {
  stats: { totalPurchases: number; totalSpent: number; downloadableProducts: number; totalReviews: number };
  recentPurchases: { id: string; orderNumber: string; finalAmount: number; paymentStatus: string; orderStatus: string; firstProductTitle: string; createdAt: string }[];
  recentDownloads: { productId: string; title: string; slug: string; thumbnailUrl: string; fileType: string; lastDownloadedAt: string; downloadCount: number }[];
}

function BuyerOverviewContent() {
  const [data, setData] = useState<BuyerOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<BuyerOverview>("/api/analytics/buyer/overview", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="buyer" title="Buyer Overview" subtitle="Live purchase metrics, downloads, and recent activity">
      {loading || !data ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { icon: ShoppingBag, label: "Total Purchases", value: data.stats.totalPurchases },
              { icon: Wallet, label: "Total Spent", value: formatCurrency(data.stats.totalSpent) },
              { icon: Download, label: "Downloadable Assets", value: data.stats.downloadableProducts },
              { icon: MessageSquareText, label: "Reviews Written", value: data.stats.totalReviews },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="pm-card p-5 space-y-2">
                <div className="flex items-center justify-between text-ink-muted">
                  <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
                  <Icon className="h-4 w-4 text-brand" />
                </div>
                <p className="font-mono text-2xl font-bold text-ink tabular-nums">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="pm-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">Recent Purchases</h2>
                <Link href="/dashboard/buyer/purchases" className="text-xs font-semibold text-brand hover:underline">View all</Link>
              </div>
              {data.recentPurchases.length === 0 ? (
                <p className="text-sm text-ink-muted">No orders yet.</p>
              ) : (
                <div className="divide-y divide-line">
                  {data.recentPurchases.map((o) => (
                    <div key={o.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-ink">{o.orderNumber}</p>
                        <p className="text-xs text-ink-muted truncate">{o.firstProductTitle} · {formatDate(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-sm font-bold text-ink">{formatCurrency(o.finalAmount)}</span>
                        <StatusBadge status={o.paymentStatus} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pm-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Recently Accessed Downloads</h2>
              {data.recentDownloads.length === 0 ? (
                <p className="text-sm text-ink-muted">Downloaded items will appear here.</p>
              ) : (
                <div className="space-y-3">
                  {data.recentDownloads.map((d) => (
                    <div key={d.productId} className="flex items-center gap-3">
                      <img src={d.thumbnailUrl} alt={d.title} className="h-11 w-16 rounded-lg object-cover border border-line shrink-0" />
                      <div className="min-w-0 flex-1">
                        <Link href={`/products/${d.slug || d.productId}`} className="text-sm font-semibold text-ink hover:text-brand truncate block">{d.title}</Link>
                        <p className="text-xs text-ink-muted font-mono">{d.fileType} · {d.downloadCount} download(s) · {formatDate(d.lastDownloadedAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function BuyerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <BuyerOverviewContent />
    </ProtectedRoute>
  );
}
