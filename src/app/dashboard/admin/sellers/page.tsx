"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, Check, Loader2, X } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Modal } from "@/components/shared/Modal";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import type { UserProfile } from "@/types";

function AdminSellersContent() {
  const [apps, setApps] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectTarget, setRejectTarget] = useState<UserProfile | null>(null);
  const [reason, setReason] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<UserProfile[]>("/api/users/admin/seller-applications", { auth: true });
      setApps(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => { void load(); });
    return () => cancelAnimationFrame(id);
  }, []);

  const reviewApp = async (id: string, action: "approve" | "reject", rejectionReason = "") => {
    try {
      await apiFetch(`/api/users/admin/seller-applications/${id}`, {
        method: "PATCH",
        auth: true,
        body: { action, rejectionReason },
      });
      toast.success(`Application ${action}d`);
      setRejectTarget(null);
      setReason("");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Review failed.");
    }
  };

  const reviewVerify = async (id: string, action: "approve" | "reject") => {
    try {
      await apiFetch(`/api/users/admin/seller-verifications/${id}`, {
        method: "PATCH",
        auth: true,
        body: { action },
      });
      toast.success(`Verification ${action}d`);
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    }
  };

  return (
    <DashboardShell role="admin" title="Seller Applications & Verification" subtitle="Approve creators to unlock Seller Studio or grant Verified badges">
      {loading ? (
        <div className="py-20 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-brand" /></div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {apps.map((u) => (
            <div key={u.id} className="pm-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-ink">{u.sellerProfile?.storeName || u.name}</h3>
                  <p className="text-xs text-ink-muted">{u.name} · {u.email}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={u.sellerProfile?.applicationStatus || "none"} label={`App: ${u.sellerProfile?.applicationStatus}`} />
                  {u.sellerProfile?.verificationStatus && u.sellerProfile.verificationStatus !== "none" && (
                    <StatusBadge status={u.sellerProfile.verificationStatus} label={`Badge: ${u.sellerProfile.verificationStatus}`} />
                  )}
                </div>
              </div>
              <p className="text-sm text-ink-secondary">{u.sellerProfile?.storeDescription || "No description provided."}</p>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
                {u.sellerProfile?.applicationStatus === "pending" && (
                  <>
                    <button type="button" onClick={() => void reviewApp(u.id, "approve")} className="pm-btn-primary px-3 py-1.5 text-xs"><Check className="h-3.5 w-3.5" /> Approve Seller</button>
                    <button type="button" onClick={() => setRejectTarget(u)} className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-danger cursor-pointer"><X className="h-3.5 w-3.5 inline" /> Reject</button>
                  </>
                )}
                {u.role === "seller" && u.sellerProfile?.verificationStatus === "pending" && (
                  <>
                    <button type="button" onClick={() => void reviewVerify(u.id, "approve")} className="pm-btn-dark px-3 py-1.5 text-xs"><BadgeCheck className="h-3.5 w-3.5" /> Grant Verified Badge</button>
                    <button type="button" onClick={() => void reviewVerify(u.id, "reject")} className="pm-btn-outline px-3 py-1.5 text-xs">Decline Badge</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(rejectTarget)} title="Reject Seller Application" onClose={() => setRejectTarget(null)}>
        <div className="space-y-4">
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why the application is rejected..."
            className="pm-input"
          />
          <button
            type="button"
            onClick={() => rejectTarget && void reviewApp(rejectTarget.id, "reject", reason)}
            className="rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-white w-full cursor-pointer"
          >
            Confirm Rejection
          </button>
        </div>
      </Modal>
    </DashboardShell>
  );
}

export default function AdminSellersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminSellersContent />
    </ProtectedRoute>
  );
}
