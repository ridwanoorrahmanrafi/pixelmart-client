"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { CheckCircle2, Loader2, Store } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";

function BecomeSellerForm() {
  const { user, refreshUser } = useAuth();
  const profile = user?.sellerProfile;
  const [storeName, setStoreName] = useState(profile?.storeName || "");
  const [storeDescription, setStoreDescription] = useState(profile?.storeDescription || "");
  const [contactEmail, setContactEmail] = useState(profile?.contactEmail || user?.email || "");
  const [contactPhone, setContactPhone] = useState(profile?.contactPhone || user?.phone || "");
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolioUrl || "");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/users/seller-application", {
        method: "POST",
        auth: true,
        body: { storeName, storeDescription, contactEmail, contactPhone, portfolioUrl },
      });
      await refreshUser();
      toast.success("Seller application submitted for Admin review!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Creator Onboarding</p>
        <h1 className="pm-section-heading text-3xl">Become a Seller</h1>
        <p className="text-sm text-ink-secondary">
          Publish digital templates, UI kits, code packages, or guides and earn 90% net on every verified sale.
        </p>
      </div>

      {user?.role === "seller" ? (
        <div className="pm-card p-8 text-center space-y-4">
          <CheckCircle2 className="h-10 w-10 text-ok mx-auto" />
          <h2 className="font-display text-xl font-bold text-ink">You are an approved Seller!</h2>
          <p className="text-sm text-ink-secondary">Head to your Seller Studio to publish and track products.</p>
          <Link href="/dashboard/seller" className="pm-btn-primary">Open Seller Studio</Link>
        </div>
      ) : user?.role === "admin" ? (
        <div className="pm-card p-8 text-center space-y-3">
          <h2 className="font-display text-xl font-bold text-ink">Admin Account</h2>
          <p className="text-sm text-ink-secondary">Review incoming Seller applications inside the Admin Console.</p>
          <Link href="/dashboard/admin/sellers" className="pm-btn-primary">Review Applications</Link>
        </div>
      ) : (
        <div className="pm-card p-6 sm:p-8 space-y-6">
          {profile?.applicationStatus && profile.applicationStatus !== "none" && (
            <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Current Application Status</span>
                <StatusBadge status={profile.applicationStatus} />
              </div>
              {profile.applicationStatus === "rejected" && profile.rejectionReason && (
                <p className="text-xs text-danger">Rejection reason: {profile.rejectionReason}</p>
              )}
              {profile.applicationStatus === "pending" && (
                <p className="text-xs text-ink-secondary">Your application is waiting for Admin approval. Seller dashboard tools remain locked until approved.</p>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Store Name *</label>
              <input required minLength={3} maxLength={60} value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Cobalt Creative Studio" className="pm-input" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Store Description *</label>
              <textarea required minLength={15} maxLength={600} rows={4} value={storeDescription} onChange={(e) => setStoreDescription(e.target.value)} placeholder="Describe the digital assets you create and your quality process..." className="pm-input" />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Contact Email *</label>
                <input type="email" required value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="pm-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink">Contact Phone</label>
                <input type="text" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX" className="pm-input" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Portfolio / Website URL</label>
              <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="https://yourstudio.dev" className="pm-input" />
            </div>
            <button type="submit" disabled={submitting} className="pm-btn-primary w-full py-2.5">
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}
              {profile?.applicationStatus === "rejected" ? "Resubmit Application" : "Submit Seller Application"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function BecomeSellerPage() {
  return (
    <ProtectedRoute>
      <BecomeSellerForm />
    </ProtectedRoute>
  );
}
