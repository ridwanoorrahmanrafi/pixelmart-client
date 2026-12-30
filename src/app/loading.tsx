import { Loader2 } from "lucide-react";

export default function GlobalLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-ink-secondary">
      <Loader2 className="h-8 w-8 animate-spin text-brand" />
      <p className="text-sm font-medium">Loading PixelMart...</p>
    </div>
  );
}
