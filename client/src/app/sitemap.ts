import type { MetadataRoute } from "next";
import { api } from "@/lib/api-client";
import type { ProblemSummary } from "@/types";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://algoforge.dev";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = ["", "/problems", "/leaderboard", "/about", "/login", "/register"].map(
    (p) => ({ url: `${BASE}${p}`, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }),
  );
  let problems: MetadataRoute.Sitemap = [];
  try {
    const res = await api.get<{ items: ProblemSummary[] }>(`${BASE}/api/problems?pageSize=100`);
    problems = res.items.map((p) => ({
      url: `${BASE}/problems/${p.slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    // Server-side fetch may not be available at build time without a public API.
  }
  return [...staticRoutes, ...problems];
}