import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <div className="pm-card max-w-md w-full p-8 sm:p-10 text-center space-y-5">
        <div className="flex justify-center"><BrandLogo size="md" /></div>
        <p className="font-mono text-5xl font-bold text-brand">404</p>
        <h1 className="font-display text-2xl font-bold text-ink">Page not found</h1>
        <p className="text-sm text-ink-secondary">
          The page or digital asset you requested does not exist or has been archived.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/" className="pm-btn-primary"><ArrowLeft className="h-4 w-4" /> Home</Link>
          <Link href="/explore" className="pm-btn-outline"><Compass className="h-4 w-4" /> Explore</Link>
        </div>
      </div>
    </div>
  );
}
