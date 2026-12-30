"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Compass,
  Download,
  Lock,
  ShieldCheck,
  Star,
  Store,
  Upload,
} from "lucide-react";
import { AiConciergeSection } from "@/components/home/AiConciergeSection";
import { ProductCard } from "@/components/shared/ProductCard";
import { SearchBar } from "@/components/shared/SearchBar";
import type { Category, FeaturedCreator, Product, ReviewItem } from "@/types";

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.4 },
};

export function HomeClient({
  featured,
  trending,
  recent,
  categories,
  creators,
  reviews,
}: {
  featured: Product[];
  trending: Product[];
  recent: Product[];
  categories: Category[];
  creators: FeaturedCreator[];
  reviews: ReviewItem[];
}) {
  const previewCards = [
    { src: "/assets/products/monolith-saas.svg", label: "Templates" },
    { src: "/assets/products/cadence-ui.svg", label: "UI Systems" },
    { src: "/assets/products/relay-starter.svg", label: "Source Code" },
    { src: "/assets/products/systems-ebook.svg", label: "Playbooks" },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-20">
      {/* Split Atelier Hero */}
      <section className="border-b border-line bg-atelier-grid">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 grid gap-12 lg:grid-cols-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand">
              <CheckCircle2 className="h-3.5 w-3.5" /> Curated multi-vendor digital assets
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-ink leading-[1.06]">
              Ship faster with{" "}
              <span className="text-brand">studio-grade</span> digital products.
            </h1>
            <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
              Discover vetted website templates, Figma UI kits, full-stack starters, vectors, pitch decks, and engineering playbooks — with Stripe-verified checkout and instant private downloads.
            </p>

            <div className="max-w-xl">
              <SearchBar />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/explore" className="pm-btn-primary px-5 py-3">
                <Compass className="h-4 w-4" /> Explore Products
              </Link>
              <Link href="/become-a-seller" className="pm-btn-outline px-5 py-3">
                <Store className="h-4 w-4" /> Become a Seller
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-ok" /> Server-verified Stripe checkout</span>
              <span className="inline-flex items-center gap-1.5"><Download className="h-4 w-4 text-brand" /> Instant private downloads</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4 text-brand" /> Admin-reviewed assets</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {previewCards.map((card, i) => (
                <div
                  key={card.label}
                  className={`pm-card overflow-hidden p-2 bg-white ${i === 1 || i === 3 ? "sm:translate-y-4" : ""}`}
                >
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-line bg-surface-alt">
                    <img src={card.src} alt={card.label} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between px-1 pt-2 pb-0.5">
                    <span className="font-mono text-[11px] font-semibold text-ink">{card.label}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Browse by Category Strip */}
      {categories.length > 0 && (
        <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Categories</p>
              <h2 className="pm-section-heading text-2xl sm:text-3xl mt-1">Browse by asset format</h2>
            </div>
            <Link href="/explore" className="text-sm font-semibold text-brand hover:underline inline-flex items-center gap-1">
              All products <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/explore?category=${encodeURIComponent(cat.slug)}`}
                className="pm-card pm-card-hover p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-base font-bold text-ink truncate">{cat.name}</h3>
                  <p className="text-xs text-ink-muted line-clamp-1 mt-0.5">{cat.description}</p>
                </div>
                <span className="rounded-lg bg-brand-soft px-2.5 py-1 font-mono text-xs font-bold text-brand shrink-0">
                  {cat.productCount || 0}
                </span>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      {/* Featured Products (MongoDB limit 6) */}
      <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Curated</p>
            <h2 className="pm-section-heading text-2xl sm:text-3xl mt-1">Featured Products</h2>
          </div>
          <Link href="/explore" className="text-sm font-semibold text-brand hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
          {featured.slice(0, 6).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </motion.section>

      {/* Mandatory Gemini AI Concierge */}
      <AiConciergeSection />

      {/* Trending Products (by totalSales) */}
      <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Most Popular</p>
            <h2 className="pm-section-heading text-2xl sm:text-3xl mt-1">Trending Products</h2>
          </div>
          <Link href="/explore?sort=popular" className="text-sm font-semibold text-brand hover:underline inline-flex items-center gap-1">
            Top selling <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch">
          {trending.slice(0, 6).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </motion.section>

      {/* Featured Creators */}
      {creators.length > 0 && (
        <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Creators</p>
            <h2 className="pm-section-heading text-2xl sm:text-3xl mt-1">Featured Studios</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((c) => (
              <Link
                key={c.id}
                href={`/creators/${c.id}`}
                className="pm-card pm-card-hover p-5 flex items-center gap-4"
              >
                <img
                  src={c.image || "/assets/avatars/seller-1.svg"}
                  alt={c.displayName}
                  className="h-14 w-14 rounded-full object-cover border border-line shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-base font-bold text-ink truncate">{c.displayName}</h3>
                    {c.isVerified && <BadgeCheck className="h-4 w-4 text-brand shrink-0" />}
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-1">{c.bio}</p>
                  <p className="font-mono text-[11px] font-semibold text-ink-secondary">
                    {c.productCount} published assets · {c.totalSales} sales
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </motion.section>
      )}

      {/* Why Choose PixelMart */}
      <motion.section {...reveal} className="border-y border-line bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Platform Trust</p>
            <h2 className="pm-section-heading text-2xl sm:text-3xl">Why Choose PixelMart</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Lock, title: "Verified Purchases", desc: "Server-side Stripe Checkout verification ensures every order total and coupon is tamper-proof." },
              { icon: Download, title: "Instant Private Delivery", desc: "Assets stay in private storage and unlock exclusively for verified buyers, owners, and admins." },
              { icon: Upload, title: "Creator-First 90% Split", desc: "Sellers keep 90% net earnings on every paid order with transparent analytics and version history." },
              { icon: ShieldCheck, title: "Moderated Quality", desc: "Every listing is reviewed by an Admin before publication, with clear specs, ratings, and updates." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-line bg-canvas p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-ink">{title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Extra Section 1: Recently Added Products */}
      {recent.length > 0 && (
        <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Fresh Releases</p>
              <h2 className="pm-section-heading text-2xl sm:text-3xl mt-1">Recently Added</h2>
            </div>
            <Link href="/explore?sort=newest" className="text-sm font-semibold text-brand hover:underline inline-flex items-center gap-1">
              See newest <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            {recent.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </motion.section>
      )}

      {/* Customer Reviews (at least 4 genuine MongoDB reviews) */}
      {reviews.length > 0 && (
        <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">Verified Buyers</p>
            <h2 className="pm-section-heading text-2xl sm:text-3xl mt-1">Customer Reviews</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <article key={r.id} className="pm-card p-5 flex flex-col gap-3">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-amber-400" : "text-slate-200"}`} />
                  ))}
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed flex-1">&ldquo;{r.comment}&rdquo;</p>
                <div className="pt-3 border-t border-line flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={r.buyerImage || "/assets/avatars/buyer-1.svg"}
                      alt={r.buyerName}
                      className="h-8 w-8 rounded-full object-cover border border-line shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink truncate">{r.buyerName}</p>
                      <Link
                        href={`/products/${r.productSlug || r.productId}`}
                        className="text-[11px] text-brand hover:underline truncate block"
                      >
                        {r.productTitle}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </motion.section>
      )}

      {/* Extra Section 2: How It Works & Become a Seller CTA */}
      <motion.section {...reveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="pm-card p-8 sm:p-12 bg-surface-alt border-line-strong grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brand">How It Works</p>
            <h2 className="pm-section-heading text-2xl sm:text-3xl">From discovery to download in three steps</h2>
            <div className="grid gap-4 sm:grid-cols-3 pt-1">
              {[
                { n: "01", t: "Discover", d: "Filter by format, price, or ask Gemini AI." },
                { n: "02", t: "Checkout", d: "Apply coupons & pay securely with Stripe." },
                { n: "03", t: "Download", d: "Access files & future version updates anytime." },
              ].map((step) => (
                <div key={step.n} className="space-y-1">
                  <span className="font-mono text-sm font-bold text-brand">{step.n}</span>
                  <h3 className="font-display text-base font-bold text-ink">{step.t}</h3>
                  <p className="text-xs text-ink-secondary">{step.d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3">
            <p className="text-sm text-ink-secondary lg:text-right">
              Ready to sell your own templates, UI kits, or code starters? Keep <strong>90%</strong> of every verified sale.
            </p>
            <Link href="/become-a-seller" className="pm-btn-dark px-6 py-3">
              <Store className="h-4 w-4" /> Start Selling on PixelMart
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
