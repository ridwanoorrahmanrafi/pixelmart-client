"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Menu, ShoppingCart, X } from "lucide-react";
import { useAuth, useCart } from "@/components/providers/AppProviders";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { cn, getDashboardPathForRole } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Products" },
  { href: "/become-a-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo size="md" />

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-brand-soft text-brand font-semibold" : "text-ink-secondary hover:text-ink hover:bg-surface-alt"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            href="/checkout"
            aria-label="Shopping cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink hover:border-line-strong hover:bg-surface-alt transition-colors"
          >
            <ShoppingCart className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          {!isLoading && user ? (
            <>
              <Link href={getDashboardPathForRole(user.role)} className="pm-btn-outline px-3.5 py-2 text-xs">
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="pm-btn-dark px-3.5 py-2 text-xs">
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="pm-btn-outline px-3.5 py-2 text-xs">
                Login
              </Link>
              <Link href="/register" className="pm-btn-primary px-3.5 py-2 text-xs">
                Register
              </Link>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2">
          <Link
            href="/checkout"
            aria-label="Shopping cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink"
          >
            <ShoppingCart className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-brand px-1 font-mono text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink cursor-pointer"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-line bg-white px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-secondary hover:bg-surface-alt hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-line flex flex-col gap-2">
            {!isLoading && user ? (
              <>
                <Link
                  href={getDashboardPathForRole(user.role)}
                  onClick={() => setOpen(false)}
                  className="pm-btn-outline w-full"
                >
                  Dashboard ({user.role})
                </Link>
                <button type="button" onClick={handleLogout} className="pm-btn-dark w-full">
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setOpen(false)} className="pm-btn-outline">
                  Login
                </Link>
                <Link href="/register" onClick={() => setOpen(false)} className="pm-btn-primary">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
