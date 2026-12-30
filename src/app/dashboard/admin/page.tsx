"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock, DollarSign, Loader2, Package, ShoppingBag, Store, Users } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface AdminOverview {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalProducts: number;
    pendingApprovals: number;
    pendingSellerApps: number;
    totalOrders: number;
    verifiedRevenue: number;
  };
  monthlyRevenue: { month: string; orders: number; revenue: number }[];
  monthlyRegistrations: { month: string; users: number }[];
  categoryDistribution: { category: string; count: number; totalSales: number }[];
}

const PIE_COLORS = ["#1d4ed8", "#059669", "#0f172a", "#3b82f6", "#d97706", "#64748b"];

function AdminOverviewContent() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<AdminOverview>("/api/analytics/admin/overview", { auth: true })
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="admin" title="Admin Overview" subtitle="Live MongoDB aggregation pipelines across users, listings, orders, and revenue">
      {loading || !data ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, label: "Total Users", value: data.stats.totalUsers },
              { icon: Store, label: "Total Sellers", value: data.stats.totalSellers },
              { icon: Users, label: "Total Buyers", value: data.stats.totalBuyers },
              { icon: Package, label: "Total Products", value: data.stats.totalProducts },
              { icon: Clock, label: "Pending Approvals", value: data.stats.pendingApprovals },
              { icon: Store, label: "Pending Seller Apps", value: data.stats.pendingSellerApps },
              { icon: ShoppingBag, label: "Total Orders", value: data.stats.totalOrders },
              { icon: DollarSign, label: "Verified Revenue", value: formatCurrency(data.stats.verifiedRevenue) },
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
              <h2 className="font-display text-lg font-bold text-ink">Monthly Verified Revenue (USD)</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ec" />
                    <XAxis dataKey="month" fontSize={12} stroke="#64748b" />
                    <YAxis fontSize={12} stroke="#64748b" />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#1d4ed8" fill="#dbeafe" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pm-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Monthly Paid Orders</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ec" />
                    <XAxis dataKey="month" fontSize={12} stroke="#64748b" />
                    <YAxis allowDecimals={false} fontSize={12} stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="orders" fill="#0f172a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pm-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">User Registrations</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlyRegistrations}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e6ec" />
                    <XAxis dataKey="month" fontSize={12} stroke="#64748b" />
                    <YAxis allowDecimals={false} fontSize={12} stroke="#64748b" />
                    <Tooltip />
                    <Bar dataKey="users" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pm-card p-6 space-y-4">
              <h2 className="font-display text-lg font-bold text-ink">Category Distribution</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.categoryDistribution} dataKey="count" nameKey="category" cx="50%" cy="50%" outerRadius={90} label>
                      {data.categoryDistribution.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminOverviewPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminOverviewContent />
    </ProtectedRoute>
  );
}
