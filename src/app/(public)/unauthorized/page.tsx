import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <div className="pm-card p-8 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-danger">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="pm-section-heading text-2xl">Access Restricted</h1>
        <p className="text-sm text-ink-secondary">
          Your account role does not have permission to view this page.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/" className="pm-btn-primary">Go Home</Link>
          <Link href="/explore" className="pm-btn-outline">Explore</Link>
        </div>
      </div>
    </div>
  );
}
