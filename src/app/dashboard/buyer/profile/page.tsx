"use client";

import { ProfileEditor } from "@/components/dashboard/ProfileEditor";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";

export default function BuyerProfilePage() {
  return (
    <ProtectedRoute allowedRoles={["buyer"]}>
      <DashboardShell role="buyer" title="My Profile" subtitle="Manage your display name, avatar, phone, and bio (role is locked)">
        <ProfileEditor />
      </DashboardShell>
    </ProtectedRoute>
  );
}
