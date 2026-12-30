import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Globe, Mail } from "lucide-react";
import { ProductCard } from "@/components/shared/ProductCard";
import { API_BASE_URL } from "@/lib/api";
import type { Product } from "@/types";

export const dynamic = "force-dynamic";

export default async function CreatorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await fetch(`${API_BASE_URL}/api/users/creators/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!res.ok) notFound();
  const json = await res.json();
  const creator = json?.data?.creator;
  const products: Product[] = json?.data?.products || [];
  if (!creator) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="pm-card p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <img
          src={creator.image || "/assets/avatars/seller-1.svg"}
          alt={creator.displayName}
          className="h-20 w-20 rounded-full object-cover border border-line shrink-0"
        />
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="pm-section-heading text-2xl sm:text-3xl">{creator.displayName}</h1>
            {creator.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft border border-blue-200 px-2.5 py-0.5 text-xs font-semibold text-brand">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified Studio
              </span>
            )}
          </div>
          <p className="text-sm text-ink-secondary max-w-2xl">{creator.bio}</p>
          <div className="flex flex-wrap gap-4 text-xs text-ink-muted pt-1">
            {creator.contactEmail && <span className="inline-flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{creator.contactEmail}</span>}
            {creator.portfolioUrl && (
              <a href={creator.portfolioUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-brand hover:underline">
                <Globe className="h-3.5 w-3.5" /> Portfolio
              </a>
            )}
            <span className="font-mono font-semibold text-ink">{creator.productCount} published assets</span>
          </div>
        </div>
        <Link href="/explore" className="pm-btn-outline">Browse All</Link>
      </div>

      <section className="space-y-6">
        <h2 className="pm-section-heading text-2xl">Published Products</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
