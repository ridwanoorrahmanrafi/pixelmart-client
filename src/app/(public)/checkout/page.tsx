"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, Lock, ShieldCheck, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { apiFetch, ApiError } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

interface OrderSummaryPayload {
  items: {
    productId: string;
    title: string;
    thumbnailUrl: string;
    categoryName: string;
    fileType: string;
    sellerName: string;
    unitPrice: number;
    discountPrice: number | null;
    grossAmount: number;
  }[];
  subtotal: number;
  productDiscountAmount: number;
  couponCode: string | null;
  couponDiscountAmount: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { items, removeItem } = useCart();
  const directProductId = searchParams.get("productId");

  const productIds = items.length > 0 ? items.map((i) => i.productId) : directProductId ? [directProductId] : [];
  const idsKey = productIds.join(",");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [summary, setSummary] = useState<OrderSummaryPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let active = true;
    const ids = idsKey ? idsKey.split(",") : [];
    if (ids.length === 0) {
      Promise.resolve().then(() => { if (active) setSummary(null); });
      return () => { active = false; };
    }
    const load = async () => {
      setLoading(true);
      setCouponError(null);
      try {
        const res = await apiFetch<OrderSummaryPayload>("/api/orders/summary", {
          method: "POST",
          auth: true,
          body: { productIds: ids, couponCode: appliedCoupon || undefined },
        });
        if (!active) return;
        setSummary(res.data);
        if (appliedCoupon && res.data.couponCode) toast.success(`Coupon ${res.data.couponCode} applied!`);
      } catch (err) {
        if (!active) return;
        if (appliedCoupon && err instanceof ApiError) {
          setCouponError(err.message);
          setAppliedCoupon("");
        } else {
          toast.error(err instanceof Error ? err.message : "Could not calculate order summary.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [idsKey, appliedCoupon]);

  const handlePay = async () => {
    if (!summary || summary.items.length === 0) return;
    setPaying(true);
    try {
      const res = await apiFetch<{ gatewayUrl: string }>("/api/orders/checkout", {
        method: "POST",
        auth: true,
        body: {
          productIds: summary.items.map((i) => i.productId),
          couponCode: summary.couponCode || undefined,
        },
      });
      if (res.data?.gatewayUrl) {
        window.location.href = res.data.gatewayUrl;
        return;
      }
      toast.error("Stripe did not return a checkout URL.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Payment initiation failed.");
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Secure Checkout</p>
        <h1 className="pm-section-heading text-3xl mt-1">Review &amp; Pay</h1>
      </div>

      {!loading && (!summary || summary.items.length === 0) ? (
        <div className="pm-card p-12 text-center space-y-4">
          <ShoppingBag className="h-10 w-10 text-ink-muted mx-auto" />
          <h2 className="font-display text-xl font-bold text-ink">Your cart is empty</h2>
          <p className="text-sm text-ink-secondary">Explore approved digital assets to add them to your order.</p>
          <Link href="/explore" className="pm-btn-primary">Explore Products</Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            {summary?.items.map((item) => (
              <div key={item.productId} className="pm-card p-4 flex items-center gap-4">
                <img src={item.thumbnailUrl} alt={item.title} className="h-18 w-28 rounded-xl object-cover border border-line bg-surface-alt shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-display text-sm font-bold text-ink truncate">{item.title}</p>
                  <p className="text-xs text-ink-muted">{item.categoryName} · {item.fileType} · by {item.sellerName}</p>
                  <div className="flex items-baseline gap-2 font-mono text-sm">
                    <span className="font-bold text-ink">{formatCurrency(item.grossAmount)}</span>
                    {item.discountPrice !== null && (
                      <span className="text-xs text-ink-muted line-through">{formatCurrency(item.unitPrice)}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  aria-label="Remove item"
                  className="rounded-lg p-2 text-ink-muted hover:bg-rose-50 hover:text-danger cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-5 pm-card p-6 space-y-5 lg:sticky lg:top-20">
            <h2 className="font-display text-lg font-bold text-ink">Order Summary</h2>

            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon code (e.g. WELCOME15)"
                  className="pm-input font-mono text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(couponInput.trim().toUpperCase())}
                  disabled={!couponInput.trim() || loading}
                  className="pm-btn-outline px-3.5 text-xs shrink-0"
                >
                  <Tag className="h-3.5 w-3.5" /> Apply
                </button>
              </div>
              {couponError && <p className="text-xs text-danger">{couponError}</p>}
              {summary?.couponCode && (
                <p className="text-xs font-medium text-ok">
                  Coupon <span className="font-mono font-bold">{summary.couponCode}</span> applied (−{formatCurrency(summary.couponDiscountAmount)}).{" "}
                  <button type="button" onClick={() => { setAppliedCoupon(""); setCouponInput(""); }} className="underline cursor-pointer">Remove</button>
                </p>
              )}
            </div>

            {loading || !summary ? (
              <div className="py-6 flex justify-center"><Loader2 className="h-5 w-5 animate-spin text-brand" /></div>
            ) : (
              <dl className="space-y-2.5 text-sm border-t border-line pt-4">
                <div className="flex justify-between"><dt className="text-ink-secondary">Subtotal</dt><dd className="font-mono">{formatCurrency(summary.subtotal)}</dd></div>
                <div className="flex justify-between text-ok"><dt>Applicable Discount</dt><dd className="font-mono">−{formatCurrency(summary.discountAmount)}</dd></div>
                <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
                  <dt>Final Amount</dt><dd className="font-mono">{formatCurrency(summary.finalAmount)} USD</dd>
                </div>
              </dl>
            )}

            <button type="button" disabled={paying || loading || !summary} onClick={handlePay} className="pm-btn-primary w-full py-3">
              {paying ? <><Loader2 className="h-4 w-4 animate-spin" /> Redirecting to Stripe...</> : <><Lock className="h-4 w-4" /> Pay with Stripe (Test Mode)</>}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-ok" /> Prices &amp; coupons verified server-side before checkout
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading checkout...</div>}>
        <CheckoutContent />
      </Suspense>
    </ProtectedRoute>
  );
}
