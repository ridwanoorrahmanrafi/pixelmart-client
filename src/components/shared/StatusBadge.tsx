import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
  blocked: "bg-rose-50 text-rose-700 border-rose-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
  admin: "bg-ink text-white border-ink",
  seller: "bg-blue-50 text-blue-700 border-blue-200",
  buyer: "bg-slate-100 text-slate-700 border-slate-200",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const key = String(status || "").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize whitespace-nowrap",
        STYLES[key] || "bg-slate-100 text-slate-700 border-slate-200"
      )}
    >
      {label || key || "unknown"}
    </span>
  );
}
