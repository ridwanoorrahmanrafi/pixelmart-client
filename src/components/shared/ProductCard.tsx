"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Heart, Scale, Star } from "lucide-react";
import { useAuth, useCompare } from "@/components/providers/AppProviders";
import { cn, formatCurrency, getEffectivePrice } from "@/lib/utils";
import type { Product } from "@/types";

export function ProductCard({ product }: { product: Product }) {
  const { user, toggleWishlist, isWishlisted } = useAuth();
  const { addToCompare, isCompared } = useCompare();

  const effective = getEffectivePrice(product.price, product.discountPrice);
  const hasDiscount = effective < product.price;
  const saved = isWishlisted(product.id);
  const compared = isCompared(product.id);

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="pm-card pm-card-hover flex h-full flex-col overflow-hidden group"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-alt border-b border-line">
        <Link href={`/products/${product.slug || product.id}`} className="block h-full w-full">
          <img
            src={product.thumbnailUrl}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="rounded-md bg-white/95 backdrop-blur px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink border border-line shadow-xs">
            {product.fileType}
          </span>
          {hasDiscount && (
            <span className="rounded-md bg-ok px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
              -{Math.round(((product.price - effective) / product.price) * 100)}%
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => addToCompare(product)}
            aria-label="Compare product"
            title="Compare product"
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition-colors cursor-pointer",
              compared
                ? "border-brand bg-brand text-white"
                : "border-line bg-white/90 text-ink-secondary hover:text-brand hover:bg-white"
            )}
          >
            <Scale className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (!user) return void toggleWishlist(product.id);
              void toggleWishlist(product.id);
            }}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            title={saved ? "Saved in wishlist" : "Save to wishlist"}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur transition-colors cursor-pointer",
              saved
                ? "border-rose-200 bg-rose-50 text-danger"
                : "border-line bg-white/90 text-ink-secondary hover:text-danger hover:bg-white"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", saved && "fill-current")} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 gap-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-brand truncate">{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-ink shrink-0">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {(product.ratingAvg || 0).toFixed(1)}
            <span className="text-ink-muted">({product.ratingCount || 0})</span>
          </span>
        </div>

        <Link href={`/products/${product.slug || product.id}`} className="group/title">
          <h3 className="font-display text-base font-bold text-ink leading-snug line-clamp-2 group-hover/title:text-brand transition-colors">
            {product.title}
          </h3>
        </Link>

        <p className="inline-flex items-center gap-1 text-xs text-ink-muted truncate">
          <span>by {product.sellerName}</span>
          {product.sellerVerified && <BadgeCheck className="h-3.5 w-3.5 text-brand shrink-0" />}
        </p>

        <div className="mt-auto pt-3 border-t border-line flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 font-mono tabular-nums">
            <span className="text-lg font-bold text-ink">{formatCurrency(effective)}</span>
            {hasDiscount && (
              <span className="text-xs text-ink-muted line-through">{formatCurrency(product.price)}</span>
            )}
          </div>
          <Link
            href={`/products/${product.slug || product.id}`}
            className="pm-btn-outline px-3 py-1.5 text-xs whitespace-nowrap"
          >
            View Details <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
