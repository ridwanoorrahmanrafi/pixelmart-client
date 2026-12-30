"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, RotateCcw, SearchX, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/shared/ProductCard";
import { SearchBar } from "@/components/shared/SearchBar";
import { apiFetch } from "@/lib/api";
import type { Category, PaginationMeta, Product } from "@/types";

function ExploreContent() {
  const router = useRouter();
  const params = useSearchParams();

  const search = params.get("search") || "";
  const category = params.get("category") || "all";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const minRating = params.get("minRating") || "";
  const fileType = params.get("fileType") || "ALL";
  const sort = params.get("sort") || "newest";
  const page = Number(params.get("page")) || 1;

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, limit: 9, pageSize: 9, totalPages: 1, hasNext: false, hasPrev: false });
  const [fileTypes, setFileTypes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const updateParams = (patch: Record<string, string | number | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all" || v === "ALL") next.delete(k);
      else next.set(k, String(v));
    }
    if (!("page" in patch)) next.set("page", "1");
    router.replace(`/explore?${next.toString()}`, { scroll: false });
  };

  useEffect(() => {
    apiFetch<Category[]>("/api/categories").then((r) => setCategories(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const qs = new URLSearchParams();
    if (search) qs.set("search", search);
    if (category && category !== "all") qs.set("category", category);
    if (minPrice) qs.set("minPrice", minPrice);
    if (maxPrice) qs.set("maxPrice", maxPrice);
    if (minRating) qs.set("minRating", minRating);
    if (fileType && fileType !== "ALL") qs.set("fileType", fileType);
    qs.set("sort", sort);
    qs.set("page", String(page));
    qs.set("limit", "9");

    Promise.resolve().then(() => { if (active) setLoading(true); });
    apiFetch<Product[]>(`/api/products?${qs.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.data || []);
        const m = res.meta as (PaginationMeta & { availableFileTypes?: string[] }) | undefined;
        if (m) {
          setMeta(m);
          if (Array.isArray(m.availableFileTypes)) setFileTypes(m.availableFileTypes);
        }
      })
      .catch(() => { if (active) setProducts([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, category, minPrice, maxPrice, minRating, fileType, sort, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Marketplace</p>
          <h1 className="pm-section-heading text-3xl sm:text-4xl mt-1">Explore Digital Products</h1>
        </div>
        <div className="max-w-2xl">
          <SearchBar
            key={search}
            defaultValue={search}
            size="sm"
            onSearch={(val) => updateParams({ search: val || null })}
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-3 pm-card p-5 space-y-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-ink inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-brand" /> Filters
            </h2>
            <button
              type="button"
              onClick={() => router.replace("/explore")}
              className="text-xs font-semibold text-ink-muted hover:text-brand inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Category</label>
            <select value={category} onChange={(e) => updateParams({ category: e.target.value })} className="pm-input">
              <option value="all">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Min ($)</label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => updateParams({ minPrice: e.target.value })}
                placeholder="0"
                className="pm-input"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Max ($)</label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => updateParams({ maxPrice: e.target.value })}
                placeholder="200"
                className="pm-input"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">Minimum Rating</label>
            <select value={minRating} onChange={(e) => updateParams({ minRating: e.target.value })} className="pm-input">
              <option value="">Any Rating</option>
              <option value="4.5">4.5+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="3">3.0+ Stars</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-ink">File Format</label>
            <select value={fileType} onChange={(e) => updateParams({ fileType: e.target.value })} className="pm-input">
              <option value="ALL">All Formats</option>
              {(fileTypes.length > 0 ? fileTypes : ["ZIP", "FIG", "PDF", "SVG", "PPTX", "KEY", "PNG"]).map((ft) => (
                <option key={ft} value={ft}>{ft}</option>
              ))}
            </select>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink-secondary">
              Showing <span className="font-mono font-bold text-ink">{products.length}</span> of{" "}
              <span className="font-mono font-bold text-ink">{meta.total}</span> approved products
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="explore-sort" className="text-xs font-semibold text-ink-muted">Sort:</label>
              <select id="explore-sort" value={sort} onChange={(e) => updateParams({ sort: e.target.value })} className="pm-input w-auto py-2">
                <option value="newest">Recently Added</option>
                <option value="popular">Best Selling / Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center gap-3 text-ink-muted">
              <Loader2 className="h-7 w-7 animate-spin text-brand" />
              <p className="text-sm">Searching catalog...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="pm-card p-12 text-center space-y-3">
              <SearchX className="h-10 w-10 text-ink-muted mx-auto" />
              <h3 className="font-display text-lg font-bold text-ink">No matching products found</h3>
              <p className="text-sm text-ink-secondary">Try broadening your keywords or clearing active filters.</p>
              <button type="button" onClick={() => router.replace("/explore")} className="pm-btn-outline mt-2">
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 items-stretch">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>

              {meta.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-line">
                  <p className="font-mono text-xs text-ink-muted">
                    Page {meta.page} of {meta.totalPages} ({meta.total} total)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!meta.hasPrev}
                      onClick={() => {
                        updateParams({ page: meta.page - 1 });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="pm-btn-outline px-3 py-1.5 text-xs"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </button>
                    <button
                      type="button"
                      disabled={!meta.hasNext}
                      onClick={() => {
                        updateParams({ page: meta.page + 1 });
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="pm-btn-outline px-3 py-1.5 text-xs"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading catalog...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
