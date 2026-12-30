"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function SearchBar({
  defaultValue = "",
  placeholder = "Search templates, Figma UI kits, creators, or file types...",
  onSearch,
  size = "lg",
}: {
  defaultValue?: string;
  placeholder?: string;
  onSearch?: (value: string) => void;
  size?: "sm" | "lg";
}) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    router.push(trimmed ? `/explore?search=${encodeURIComponent(trimmed)}` : "/explore");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 rounded-2xl border border-line-strong bg-white shadow-sm focus-within:border-brand focus-within:ring-4 focus-within:ring-blue-600/10 ${
        size === "lg" ? "p-2 pl-4" : "p-1.5 pl-3"
      }`}
    >
      <Search className="h-4 w-4 text-ink-muted shrink-0" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Search digital products"
        className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted outline-none"
      />
      <button
        type="submit"
        className={`pm-btn-primary shrink-0 ${size === "lg" ? "px-5 py-2.5" : "px-3.5 py-2 text-xs"}`}
      >
        Search
      </button>
    </form>
  );
}
