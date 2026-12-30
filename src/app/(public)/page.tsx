import { HomeClient } from "@/components/home/HomeClient";
import { API_BASE_URL } from "@/lib/api";
import type { Category, FeaturedCreator, Product, ReviewItem } from "@/types";

export const dynamic = "force-dynamic";

async function safeGet<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { cache: "no-store" });
    if (!res.ok) return fallback;
    const json = await res.json();
    return (json?.data ?? fallback) as T;
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [collections, categories, creators, reviews] = await Promise.all([
    safeGet<{ featured: Product[]; trending: Product[]; recent: Product[] }>("/api/products/home", {
      featured: [],
      trending: [],
      recent: [],
    }),
    safeGet<Category[]>("/api/categories", []),
    safeGet<FeaturedCreator[]>("/api/users/creators/featured?limit=6", []),
    safeGet<ReviewItem[]>("/api/reviews/featured?limit=6", []),
  ]);

  return (
    <HomeClient
      featured={collections.featured}
      trending={collections.trending}
      recent={collections.recent}
      categories={categories}
      creators={creators}
      reviews={reviews}
    />
  );
}
