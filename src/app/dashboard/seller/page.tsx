"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CheckCircle2, Clock, Loader2, Package, Star, TrendingUp, Wallet, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface SellerOverview {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    totalSales: number;
    grossSales: number;
    commission: number;
    estimatedEarnings: number;
    avgRating: number;
  };
  monthlySeries: { month: string; sales: number; gross: number; earnings: number }[];
  bestSellingProducts: { id: string; title: string; slug: string; thumbnailUrl: string; categoryName: string; price: number; totalSales: number; ratingAvg: number }[];
}

function SellerOverviewContent() {
  const [data, setData] = useState<SellerOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<SellerOverview>("/api/analytics/seller/overview", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="seller" title="Seller Overview" subtitle="Live MongoDB aggregation of your catalog, sales, and 90% net earnings">
      {loading || !data ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Package, label: "Total Products", value: data.stats.totalProducts },
              { icon: CheckCircle2, label: "Approved", value: data.stats.approvedProducts },
              { icon: Clock, label: "Pending", value: data.stats.pendingProducts },
              { icon: XCircle, label: "Rejected", value: data.stats.rejectedProducts },
              { icon: TrendingUp, label: "Total Sales", value: data.stats.totalSales },
              { icon: Wallet, label: "Estimated Earnings (90%)", value: formatCurrency(data.stats.estimatedEarnings) },
              { icon: Wallet, label: "Gross Sales", value: formatCurrency(data.stats.grossSales) },
              { icon: Star, label: "Avg Rating", value: `${data.stats.avgRating.toFixed(1)} ★` },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="pm-card p-5 space-y-2">
                <div className="flex items-center justify-between text-ink-muted">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">{label}</span>
                  <Icon className="h-4 w-4 text-brand" />
                </div>
                <p className="font-mono text-2xl font-bold text-ink tabular-nums">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="pm-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Monthly Net Earnings (USD)</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ec" />
                    <XAxis dataKey="month" fontSize={12} stroke="#64748b" />
                    <YAxis fontSize={12} stroke="#64748b" />
                    <Tooltip />
                    <Area type="monotone" dataKey="earnings" stroke="#1d4ed8" fill="#dbeafe" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pm-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Monthly Units Sold</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ec" />
                    <XAxis dataKey="month" fontSize={12} stroke="#64748b" />
                    <YAxis allowDecimals={false} fontSize={12} stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="sales" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="pm-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Best-Selling Products</h2>
              <Link href="/dashboard/seller/products/add" className="pm-btn-primary px-3 py-1.5 text-xs">Add New Product</Link>
            </div>
            {data.bestSellingProducts.length === 0 ? (
              <p className="text-sm text-ink-muted">No approved products yet.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {data.bestSellingProducts.map((p) => (
                  <Link key={p.id} href={`/products/${p.slug || p.id}`} className="rounded-xl border border-line p-3 flex items-center gap-3 hover:border-brand">
                    <img src={p.thumbnailUrl} alt={p.title} className="h-12 w-18 rounded-lg object-cover border border-line shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink truncate">{p.title}</p>
                      <p className="font-mono text-xs text-ink-muted">{p.totalSales} sales · {formatCurrency(p.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function SellerOverviewPage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerOverviewContent />
    </ProtectedRoute>
  );
}
