"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, ShoppingBag, XCircle } from "lucide-react";
import { useAuth, useCart } from "@/components/providers/AppProviders";
import { apiFetch } from "@/lib/api";

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const orderParam = params.get("order") || "";
  const tranParam = params.get("tranId") || "";
  const { user, isLoading: authLoading } = useAuth();
  const { clearCart } = useCart();

  const [status, setStatus] = useState<"verifying" | "paid" | "failed">("verifying");
  const [message, setMessage] = useState("Confirming your payment directly with Stripe...");
  const [receipt, setReceipt] = useState({ order: orderParam, tranId: tranParam });

  const needsLogin = !authLoading && !user && Boolean(sessionId);

  useEffect(() => {
    if (authLoading) return;
    if (!sessionId) {
      Promise.resolve().then(() => {
        setStatus("failed");
        setMessage("Missing Stripe checkout session identifier. Check My Purchases after signing in.");
      });
      return;
    }
    if (!user) return;
    let active = true;
    apiFetch<{ status: string; orderNumber: string; tranId: string }>("/api/payments/stripe/verify", {
      method: "POST",
      auth: true,
      body: { sessionId },
    })
      .then((res) => {
        if (!active) return;
        setReceipt({ order: res.data.orderNumber || orderParam, tranId: res.data.tranId || tranParam });
        if (res.data.status === "paid") {
          setStatus("paid");
          setMessage("Your Stripe transaction has been verified server-side. Downloads are now unlocked.");
          clearCart();
        } else {
          setStatus("failed");
          setMessage("Stripe did not confirm settlement for this session.");
        }
      })
      .catch((err) => {
        if (!active) return;
        setStatus("failed");
        setMessage(err instanceof Error ? err.message : "Could not verify payment with Stripe.");
      });
    return () => { active = false; };
  }, [sessionId, orderParam, tranParam, user, authLoading, clearCart]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <div className="pm-card p-8 sm:p-10 text-center space-y-5">
        {needsLogin ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-warn"><ShoppingBag className="h-8 w-8" /></div>
        ) : status === "verifying" ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : status === "paid" ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-ok"><CheckCircle2 className="h-9 w-9" /></div>
        ) : (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-danger"><XCircle className="h-9 w-9" /></div>
        )}

        <h1 className="pm-section-heading text-3xl">
          {needsLogin ? "Sign In to Verify" : status === "verifying" ? "Verifying Payment..." : status === "paid" ? "Payment Verified!" : "Verification Failed"}
        </h1>
        <p className="text-sm text-ink-secondary">
          {needsLogin ? "Sign in with the Buyer account used at checkout to confirm your Stripe receipt." : message}
        </p>

        {(receipt.order || receipt.tranId) && (
          <div className="rounded-xl bg-canvas border border-line p-4 text-left text-xs font-mono space-y-1">
            {receipt.order && <p><span className="text-ink-muted">Order:</span> <span className="font-bold text-ink">{receipt.order}</span></p>}
            {receipt.tranId && <p><span className="text-ink-muted">Transaction:</span> <span className="font-bold text-ink">{receipt.tranId}</span></p>}
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {needsLogin ? (
            <Link href={`/login?next=${encodeURIComponent(`/payment/success?session_id=${sessionId}${orderParam ? `&order=${orderParam}` : ""}${tranParam ? `&tranId=${tranParam}` : ""}`)}`} className="pm-btn-primary">
              Sign In &amp; Verify
            </Link>
          ) : status === "paid" ? (
            <Link href="/dashboard/buyer/purchases" className="pm-btn-primary"><ShoppingBag className="h-4 w-4" /> My Purchases</Link>
          ) : (
            <Link href="/checkout" className="pm-btn-primary">Return to Checkout</Link>
          )}
          <Link href="/explore" className="pm-btn-outline">Keep Exploring</Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-ink-muted">Verifying...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
