import Link from "next/link";
import { Github, Linkedin, Mail, MapPin } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-ink-secondary leading-relaxed">
              Curated multi-vendor digital marketplace for templates, Figma UI systems, source-code starters, vectors, pitch decks, and engineering playbooks.
            </p>
            <div className="flex items-center gap-2.5">
              {/* Updated X logo (replaces legacy Twitter bird) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-secondary hover:border-ink hover:text-ink transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on GitHub"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-secondary hover:border-ink hover:text-ink transition-colors"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-secondary hover:border-ink hover:text-ink transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-ink">Marketplace</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li><Link href="/" className="hover:text-brand transition-colors">Home</Link></li>
              <li><Link href="/explore" className="hover:text-brand transition-colors">Explore Products</Link></li>
              <li><Link href="/compare" className="hover:text-brand transition-colors">Compare Assets</Link></li>
              <li><Link href="/become-a-seller" className="hover:text-brand transition-colors">Become a Seller</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-ink">Company & Legal</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li><Link href="/about" className="hover:text-brand transition-colors">About PixelMart</Link></li>
              <li><Link href="/contact" className="hover:text-brand transition-colors">Contact Support</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-brand transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-brand transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-ink">Contact</h4>
            <ul className="space-y-2.5 text-sm text-ink-secondary">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-brand shrink-0" /> support@pixelmart.dev</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-brand shrink-0" /> Dhaka, Bangladesh</li>
            </ul>
            <p className="text-xs text-ink-muted pt-1">
              Payments verified server-side via Stripe Checkout (Test Mode).
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-line pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p>&copy; {new Date().getFullYear()} PixelMart Digital Marketplace. All rights reserved.</p>
          <p>Built with Next.js, Express 5, MongoDB Atlas, Firebase &amp; Gemini AI.</p>
        </div>
      </div>
    </footer>
  );
}
