"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CreditCard,
  ExternalLink,
  FolderKanban,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  TicketPercent,
  UserCircle2,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}

const ROLE_MENUS: Record<UserRole, { label: string; items: NavItem[] }> = {
  buyer: {
    label: "Buyer Workspace",
    items: [
      { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
      { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
      { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: MessageSquareText },
      { href: "/dashboard/buyer/profile", label: "Profile", icon: UserCircle2 },
    ],
  },
  seller: {
    label: "Seller Studio",
    items: [
      { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/seller/products", label: "My Products", icon: Package, exact: true },
      { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusCircle },
      { href: "/dashboard/seller/sales", label: "Sales", icon: BarChart3 },
      { href: "/dashboard/seller/earnings", label: "Earnings (90%)", icon: Wallet },
      { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquareText },
      { href: "/dashboard/seller/profile", label: "Seller Profile", icon: UserCircle2 },
    ],
  },
  admin: {
    label: "Admin Console",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: Store },
      { href: "/dashboard/admin/products", label: "Products", icon: Package },
      { href: "/dashboard/admin/categories", label: "Categories", icon: FolderKanban },
      { href: "/dashboard/admin/orders", label: "Orders", icon: ShoppingBag },
      { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquareText },
      { href: "/dashboard/admin/coupons", label: "Coupons", icon: TicketPercent },
    ],
  },
};

export function DashboardShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: UserRole;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menu = ROLE_MENUS[role];

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const renderSidebar = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-line px-5">
        <BrandLogo size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-ink-muted hover:bg-surface-alt cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-4">
        <div className="rounded-xl border border-line bg-canvas p-3 flex items-center gap-3">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover border border-line bg-white shrink-0"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white font-display font-bold text-sm shrink-0">
              {(user?.name || "U").slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink truncate">{user?.name}</p>
            <p className="text-xs text-ink-muted truncate">{user?.email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">{menu.label}</span>
          <StatusBadge status={role} />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-1 pb-4" aria-label="Dashboard navigation">
        {menu.items.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand text-white shadow-sm"
                  : "text-ink-secondary hover:bg-surface-alt hover:text-ink"
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-white" : "text-ink-muted")} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-line p-3 space-y-1">
        <Link
          href="/explore"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-ink-secondary hover:bg-surface-alt hover:text-ink"
        >
          <ExternalLink className="h-4 w-4 text-ink-muted" />
          Browse Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-danger hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas flex">
      <aside className="hidden lg:block lg:w-68 lg:shrink-0 border-r border-line bg-white sticky top-0 h-screen">
        {renderSidebar()}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside className="h-full w-72 bg-white border-r border-line shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {renderSidebar()}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/95 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-ink truncate">{title}</h1>
              {subtitle && <p className="hidden sm:block text-xs text-ink-muted truncate">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/" className="pm-btn-outline px-3 py-1.5 text-xs hidden sm:inline-flex">
              Storefront
            </Link>
            {user?.role === "buyer" && (
              <Link href="/become-a-seller" className="pm-btn-primary px-3 py-1.5 text-xs hidden md:inline-flex">
                Become a Seller
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
