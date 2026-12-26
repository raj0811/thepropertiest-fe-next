import type { MetadataRoute } from "next";
import { listProperties } from "@/lib/server";
import { searchHref } from "@/lib/search";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = [{ url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 }, { url: `${SITE_URL}/properties`, changeFrequency: "daily", priority: 0.9 }];
  const places = new Set<string>();
  for (let page = 1; page <= 100; page++) {
    const res = await listProperties(page, 100);
    if (!res) break;
    for (const p of res.items) {
      const tab = p.listingType === "SELL" ? "buy" : p.listingType === "RENT" ? "rent" : p.listingType === "LEASE" ? "lease" : "";
      const city = (p.address?.city ?? p.city)?.trim();
      if (tab && city) places.add(searchHref({ tab, location: city }).replace(/&/g, "&amp;"));
    }
    for (const p of res.items) urls.push({ url: `${SITE_URL}/properties/${p._id}`, changeFrequency: "weekly", priority: 0.8 });
    if (!res.hasMore) break;
  }
  for (const path of places) urls.push({ url: `${SITE_URL}${path}`, changeFrequency: "daily", priority: 0.9 });
  return urls;
}
