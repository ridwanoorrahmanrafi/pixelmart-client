"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/components/providers/AppProviders";
import { ProductCard } from "@/components/shared/ProductCard";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/types";

function WishlistContent() {
  const { user } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Product[]>("/api/users/me/wishlist", { auth: true })
      .then((res) => setItems(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.wishlist?.length]);

  return (
    <DashboardShell role="buyer" title="Wishlist" subtitle="Saved digital assets for quick comparison and checkout">
      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : items.length === 0 ? (
        <div className="pm-card p-12 text-center space-y-3">
          <Heart className="h-9 w-9 text-ink-muted mx-auto" />
          <p className="text-sm text-ink-secondary">Your wishlist is empty. Save products you love while browsing.</p>
          <Link href="/explore" className="pm-btn-primary">Explore Catalog</Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 items-stretch">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </DashboardShell>
  );
}

export default function BuyerWishlistPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <WishlistContent />
    </ProtectedRoute>
  );
}
