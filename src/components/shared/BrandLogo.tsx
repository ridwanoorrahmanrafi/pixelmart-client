import Link from "next/link";

export function BrandLogo({ size = "md", href = "/" }: { size?: "sm" | "md" | "lg"; href?: string }) {
  const dims = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const text = size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  const content = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span className={`inline-flex ${dims} items-center justify-center rounded-xl bg-ink text-white shadow-sm shrink-0`}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="2" fill="#3B82F6" />
          <rect x="13" y="3" width="8" height="8" rx="2" fill="#FFFFFF" />
          <rect x="3" y="13" width="8" height="8" rx="2" fill="#FFFFFF" fillOpacity="0.7" />
          <rect x="13" y="13" width="8" height="8" rx="2" fill="#10B981" />
        </svg>
      </span>
      <span className={`font-display font-bold tracking-tight text-ink ${text}`}>
        Pixel<span className="text-brand">Mart</span>
      </span>
    </span>
  );

  return href ? <Link href={href} className="inline-flex items-center">{content}</Link> : content;
}
