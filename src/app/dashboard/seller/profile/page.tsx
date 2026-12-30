"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { BadgeCheck, ExternalLink, Loader2 } from "lucide-react";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useAuth } from "@/components/providers/AppProviders";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";

function SellerProfileContent() {
  const { user, refreshUser } = useAuth();
  const [note, setNote] = useState(user?.sellerProfile?.verificationNote || "");
  const [portfolioUrl, setPortfolioUrl] = useState(user?.sellerProfile?.portfolioUrl || "");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestVerify = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/users/seller-verification", {
        method: "POST",
        auth: true,
        body: { verificationNote: note, portfolioUrl },
      });
      await refreshUser();
      toast.success("Verification request submitted for Admin review!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit verification.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell role="seller" title="Seller Profile" subtitle="Manage studio info and apply for the Verified Creator badge">
      <div className="space-y-8">
        <ProfileEditor />

        <div className="pm-card p-6 sm:p-8 space-y-5 max-w-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink inline-flex items-center gap-2">
                <BadgeCheck className="h-5 w-5 text-brand" /> Creator Verification Badge
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">Stand out with a verified check mark on your profile and product cards.</p>
            </div>
            <StatusBadge status={user?.sellerProfile?.verificationStatus || "none"} />
          </div>

          {user && (
            <Link href={`/creators/${user.id}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
              <ExternalLink className="h-3.5 w-3.5" /> View Public Creator Profile
            </Link>
          )}

          {user?.sellerProfile?.verificationStatus !== "approved" && (
            <form onSubmit={handleRequestVerify} className="space-y-3 pt-2 border-t border-line">
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="Portfolio or studio URL (https://...)"
                className="pm-input"
              />
              <textarea
                required
                minLength={10}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Provide verification details (registered studio, GitHub/Dribbble links, etc.)"
                className="pm-input"
              />
              <button type="submit" disabled={submitting} className="pm-btn-primary text-xs">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Request Verification
              </button>
            </form>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export default function SellerProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["seller"]}>
      <SellerProfileContent />
    </ProtectedRoute>
  );
}
