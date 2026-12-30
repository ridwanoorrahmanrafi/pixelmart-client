"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  Download,
  FileArchive,
  Heart,
  Loader2,
  Pencil,
  Scale,
  ShoppingCart,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import { useAuth, useCart, useCompare } from "@/components/providers/AppProviders";
import { ProductCard } from "@/components/shared/ProductCard";
import { apiFetch, downloadProtectedFile } from "@/lib/api";
import { formatCurrency, formatDate, getEffectivePrice } from "@/lib/utils";
import type { Product, ReviewItem } from "@/types";

interface DetailPayload {
  product: Product;
  hasPurchased: boolean;
  seller: { id: string; name: string; ownerName: string; image: string; bio: string; isVerified: boolean };
  relatedProducts: Product[];
}

export default function ProductDetailsPage({ params }: { params: Promise<{ identifier: string }> }) {
  const { identifier } = use(params);
  const router = useRouter();
  const { user, toggleWishlist, isWishlisted } = useAuth();
  const { addItem, hasItem } = useCart();
  const { addToCompare, isCompared } = useCompare();

  const [detail, setDetail] = useState<DetailPayload | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => { if (active) setLoading(true); });
    apiFetch<DetailPayload>(`/api/products/${encodeURIComponent(identifier)}`, { auth: Boolean(user) })
      .then((res) => {
        if (!active) return;
        setDetail(res.data);
        return apiFetch<ReviewItem[]>(`/api/reviews/product/${encodeURIComponent(res.data.product.id)}`);
      })
      .then((revRes) => {
        if (active && revRes) setReviews(revRes.data || []);
      })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Product not found."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [identifier, user]);

  const reloadReviews = async (prodId: string) => {
    const revRes = await apiFetch<ReviewItem[]>(`/api/reviews/product/${encodeURIComponent(prodId)}`);
    setReviews(revRes.data || []);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-2 text-ink-muted">
        <Loader2 className="h-6 w-6 animate-spin text-brand" /> Loading product...
      </div>
    );
  }
  if (error || !detail) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center space-y-4">
        <h1 className="pm-section-heading text-2xl">Product unavailable</h1>
        <p className="text-sm text-ink-secondary">{error || "Could not find this digital product."}</p>
        <Link href="/explore" className="pm-btn-primary">Back to Explore</Link>
      </div>
    );
  }

  const { product, hasPurchased, seller, relatedProducts } = detail;
  const effective = getEffectivePrice(product.price, product.discountPrice);
  const hasDiscount = effective < product.price;
  const isOwner = user?.id === product.sellerId;
  const ownReview = user ? reviews.find((r) => r.buyerId === user.id) : null;

  const handleBuyNow = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/checkout?productId=${product.id}`)}`);
      return;
    }
    if (user.role !== "buyer") {
      toast.error("Only Buyer accounts can purchase products.");
      return;
    }
    addItem(product);
    router.push("/checkout");
  };

  const handleAddToCart = () => {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/products/${product.slug || product.id}`)}`);
      return;
    }
    if (user.role !== "buyer") {
      toast.error("Only Buyer accounts can add items to the cart.");
      return;
    }
    addItem(product);
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadProtectedFile(product.id, `${product.slug}.${product.fileType.toLowerCase()}`);
      toast.success("Download started!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloading(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      if (editingId) {
        await apiFetch(`/api/reviews/${editingId}`, { method: "PATCH", auth: true, body: { rating, comment } });
        toast.success("Review updated");
      } else {
        await apiFetch("/api/reviews", { method: "POST", auth: true, body: { productId: product.id, rating, comment } });
        toast.success("Review submitted");
      }
      setEditingId(null);
      setComment("");
      setRating(5);
      await reloadReviews(product.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE", auth: true });
      toast.success("Review deleted");
      await reloadReviews(product.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-14">
      <div className="grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="pm-card overflow-hidden bg-surface-alt aspect-[16/10]">
            <img src={product.thumbnailUrl} alt={product.title} className="h-full w-full object-cover" />
          </div>
          {product.previewImages && product.previewImages.length > 1 && (
            <div className="grid grid-cols-3 gap-3">
              {product.previewImages.slice(0, 3).map((src, i) => (
                <div key={i} className="pm-card overflow-hidden aspect-[16/10] bg-surface-alt">
                  <img src={src} alt={`${product.title} preview ${i + 1}`} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}

          <div className="pm-card p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-xl font-bold text-ink">Overview</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">{product.fullDescription || product.shortDescription}</p>
            {product.tags && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {product.tags.map((t) => (
                  <Link
                    key={t}
                    href={`/explore?search=${encodeURIComponent(t)}`}
                    className="rounded-full bg-surface-alt border border-line px-3 py-1 text-xs font-medium text-ink-secondary hover:border-brand hover:text-brand"
                  >
                    #{t}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
          <div className="pm-card p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="rounded-full bg-brand-soft px-3 py-1 font-semibold text-brand">{product.categoryName}</span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-ink">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {(product.ratingAvg || 0).toFixed(1)} ({product.ratingCount || 0})
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="pm-section-heading text-2xl sm:text-3xl">{product.title}</h1>
              <p className="text-sm text-ink-secondary">{product.shortDescription}</p>
            </div>

            <div className="flex items-baseline gap-3 font-mono tabular-nums">
              <span className="text-3xl font-bold text-ink">{formatCurrency(effective)}</span>
              {hasDiscount && <span className="text-base text-ink-muted line-through">{formatCurrency(product.price)}</span>}
              {hasDiscount && (
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-bold text-ok">
                  Save {formatCurrency(product.price - effective)}
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {hasPurchased || isOwner || user?.role === "admin" ? (
                <button type="button" disabled={downloading} onClick={handleDownload} className="pm-btn-primary w-full py-3">
                  {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                  Download Digital Package ({product.fileType})
                </button>
              ) : (
                <>
                  <button type="button" onClick={handleBuyNow} className="pm-btn-primary w-full py-3">
                    <Zap className="h-4 w-4" /> Buy Now
                  </button>
                  <button type="button" onClick={handleAddToCart} className="pm-btn-outline w-full py-2.5">
                    <ShoppingCart className="h-4 w-4" /> {hasItem(product.id) ? "Added to Cart" : "Add to Cart"}
                  </button>
                </>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => void toggleWishlist(product.id)} className="pm-btn-outline py-2 text-xs">
                  <Heart className={`h-3.5 w-3.5 ${isWishlisted(product.id) ? "fill-danger text-danger" : ""}`} />
                  {isWishlisted(product.id) ? "Wishlisted" : "Wishlist"}
                </button>
                <button type="button" onClick={() => addToCompare(product)} className="pm-btn-outline py-2 text-xs">
                  <Scale className="h-3.5 w-3.5" /> {isCompared(product.id) ? "Comparing" : "Compare"}
                </button>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 pt-4 border-t border-line text-xs">
              <div><dt className="text-ink-muted">File Format</dt><dd className="font-mono font-bold text-ink mt-0.5 inline-flex items-center gap-1"><FileArchive className="h-3.5 w-3.5 text-brand" />{product.fileType}</dd></div>
              <div><dt className="text-ink-muted">Package Size</dt><dd className="font-mono font-bold text-ink mt-0.5">{product.fileSize || "—"}</dd></div>
              <div><dt className="text-ink-muted">Version</dt><dd className="font-mono font-bold text-ink mt-0.5">v{product.version || "1.0.0"}</dd></div>
              <div><dt className="text-ink-muted">Last Updated</dt><dd className="font-mono font-bold text-ink mt-0.5">{formatDate(product.lastUpdatedAt)}</dd></div>
            </dl>
          </div>

          <Link href={`/creators/${seller.id}`} className="pm-card pm-card-hover p-5 flex items-center gap-4">
            <img src={seller.image || "/assets/avatars/seller-1.svg"} alt={seller.name} className="h-12 w-12 rounded-full object-cover border border-line shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-display text-sm font-bold text-ink truncate">{seller.name}</p>
                {seller.isVerified && <BadgeCheck className="h-4 w-4 text-brand shrink-0" />}
              </div>
              <p className="text-xs text-ink-muted line-clamp-1">{seller.bio || "View studio profile & assets"}</p>
            </div>
          </Link>
        </aside>
      </div>

      {/* Verified Buyer Reviews */}
      <section className="space-y-6">
        <h2 className="pm-section-heading text-2xl">Verified Reviews ({reviews.length})</h2>
        {user?.role === "buyer" && hasPurchased && !isOwner && (!ownReview || editingId) && (
          <form onSubmit={handleReviewSubmit} className="pm-card p-6 space-y-4 max-w-2xl">
            <h3 className="font-display text-base font-bold text-ink">{editingId ? "Update your review" : "Leave a verified review"}</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} className="cursor-pointer" aria-label={`${n} stars`}>
                  <Star className={`h-6 w-6 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
                </button>
              ))}
            </div>
            <textarea
              required
              minLength={5}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share what worked well about this digital asset..."
              className="pm-input"
            />
            <div className="flex gap-2">
              <button type="submit" disabled={submittingReview} className="pm-btn-primary">
                {submittingReview ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {editingId ? "Save Changes" : "Submit Review"}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setComment(""); }} className="pm-btn-outline">Cancel</button>
              )}
            </div>
          </form>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {reviews.length === 0 ? (
            <p className="text-sm text-ink-muted">No reviews yet. Verified buyers can leave the first review after purchase.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="pm-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img src={r.buyerImage || "/assets/avatars/buyer-1.svg"} alt={r.buyerName} className="h-9 w-9 rounded-full object-cover border border-line" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{r.buyerName}</p>
                      <p className="text-[11px] text-ink-muted">{formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-ink-secondary">{r.comment}</p>
                {user?.id === r.buyerId && (
                  <div className="flex gap-3 pt-2 border-t border-line text-xs">
                    <button
                      type="button"
                      onClick={() => { setEditingId(r.id); setRating(r.rating); setComment(r.comment); }}
                      className="inline-flex items-center gap-1 font-semibold text-brand hover:underline cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteReview(r.id)}
                      className="inline-flex items-center gap-1 font-semibold text-danger hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="space-y-6">
          <h2 className="pm-section-heading text-2xl">Related Products</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
            {relatedProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
