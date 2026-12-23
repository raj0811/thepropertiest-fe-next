import type { MetadataRoute } from "next";
import { listProperties } from "@/lib/server";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const urls: MetadataRoute.Sitemap = [{ url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 }];
  for (let page = 1; page <= 100; page++) {
    const res = await listProperties(page, 100);
    if (!res) break;
    for (const p of res.items) urls.push({ url: `${SITE_URL}/properties/${p._id}`, changeFrequency: "weekly", priority: 0.8 });
    if (!res.hasMore) break;
  }
  return urls;
}
