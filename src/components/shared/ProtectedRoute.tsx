"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/AppProviders";
import type { UserRole } from "@/types";

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles?: UserRole[];
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isBlocked } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!user && !isBlocked) {
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
      return;
    }
    if (user && allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [user, isLoading, isBlocked, allowedRoles, pathname, router]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-ink-secondary">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
        <p className="text-sm font-medium">Verifying your session...</p>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="pm-card max-w-md p-8 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-danger">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-ink">Account Suspended</h2>
          <p className="text-sm text-ink-secondary">
            Your account has been blocked by an administrator. Contact support if you believe this is a mistake.
          </p>
        </div>
      </div>
    );
  }

  if (!user || (allowedRoles && !allowedRoles.includes(user.role))) return null;
  return <>{children}</>;
}
