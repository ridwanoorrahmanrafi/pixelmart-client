"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Ban } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { apiFetch } from "@/lib/api";

function CancelledContent() {
  const params = useSearchParams();
  const order = params.get("order") || "";
  const tranId = params.get("tranId") || "";
  const { user } = useAuth();

  useEffect(() => {
    if (!user || !tranId) return;
    apiFetch("/api/payments/stripe/cancel", { method: "POST", auth: true, body: { tranId } }).catch(() => {});
  }, [user, tranId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <div className="pm-card p-8 sm:p-10 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-warn">
          <Ban className="h-9 w-9" />
        </div>
        <h1 className="pm-section-heading text-3xl">Payment Cancelled</h1>
        <p className="text-sm text-ink-secondary">
          You cancelled Stripe checkout. Your cart items are still saved whenever you&apos;re ready.
        </p>
        {order && <p className="font-mono text-xs text-ink-muted">Order: <span className="font-bold text-ink">{order}</span></p>}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/checkout" className="pm-btn-primary">Return to Cart</Link>
          <Link href="/" className="pm-btn-outline">Go Home</Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Loading...</div>}>
      <CancelledContent />
    </Suspense>
  );
}
