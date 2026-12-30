import Link from "next/link";
import { Award, ShieldCheck, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">About PixelMart</p>
        <h1 className="pm-section-heading text-3xl sm:text-4xl">A disciplined marketplace for creators who ship</h1>
        <p className="text-base text-ink-secondary leading-relaxed">
          PixelMart connects independent designers, engineers, and strategists with teams searching for dependable website templates, UI systems, full-stack starters, vectors, pitch decks, and engineering playbooks.
        </p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "Human-Moderated Quality", desc: "Every listing passes Admin review before going live with transparent specs and versioning." },
          { icon: Award, title: "90% Creator Share", desc: "Creators keep 90% of verified gross sales with real-time earnings analytics." },
          { icon: Users, title: "Verified Reviews", desc: "Only confirmed purchasers can rate and review products, keeping feedback grounded." },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="pm-card p-6 space-y-2.5">
            <Icon className="h-5 w-5 text-brand" />
            <h2 className="font-display text-base font-bold text-ink">{title}</h2>
            <p className="text-sm text-ink-secondary">{desc}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-3">
        <Link href="/explore" className="pm-btn-primary">Explore Catalog</Link>
        <Link href="/become-a-seller" className="pm-btn-outline">Become a Seller</Link>
      </div>
    </div>
  );
}
