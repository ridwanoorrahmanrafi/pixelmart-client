import Link from "next/link";
import { XCircle } from "lucide-react";

export default function PaymentFailedPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <div className="pm-card p-8 sm:p-10 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-danger">
          <XCircle className="h-9 w-9" />
        </div>
        <h1 className="pm-section-heading text-3xl">Payment Failed</h1>
        <p className="text-sm text-ink-secondary">
          Your payment could not be completed or verified. No funds were captured and your cart items remain saved.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/checkout" className="pm-btn-primary">Try Again</Link>
          <Link href="/explore" className="pm-btn-outline">Browse Catalog</Link>
        </div>
      </div>
    </div>
  );
}
