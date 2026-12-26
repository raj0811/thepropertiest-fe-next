import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import JsonLd from "@/components/JsonLd";
import HomeTheme from "@/components/landing/HomeTheme";
import PropertySearch from "@/components/PropertySearch";
import { apiParams, searchHref } from "@/lib/search";
import { searchListings } from "@/lib/server";
import { openGraph, SITE_URL } from "@/lib/site";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const read = async (searchParams: Props["searchParams"]) => {
  const values = await searchParams;
  return (key: string) => {
    const value = values[key];
    return (Array.isArray(value) ? value[0] : value) ?? null;
  };
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const get = await read(searchParams);
  const tab = get("tab");
  const place = get("location")?.trim().slice(0, 60);
  const where = (place || "Mumbai").replace(/\b\w/g, (c) => c.toUpperCase());
  const deal = tab === "buy" ? "for Sale" : tab === "rent" ? "for Rent" : tab === "lease" ? "for Lease" : "for Sale & Rent";
  const title = `Property ${deal} in ${where}`;
  const description = `Find ${where} property ${deal.toLowerCase()} on The Propertist. Compare flats by price, BHK and carpet area, then contact the listing agent.`;
  const url = searchHref({ tab: tab ?? undefined, location: place, page: Number(get("page")) > 1 ? get("page")! : undefined });

  // Filtered and AI views repeat the main pages, and empty ones have nothing to offer a searcher.
  const filtered = ["q", "bhk", "min", "max", "sort"].some((key) => get(key));
  const empty = !filtered && (await searchListings(apiParams(get).toString()))?.total === 0;

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: filtered || empty ? { index: false, follow: true } : undefined,
    openGraph: { ...openGraph, title, description, url },
  };
}

export default async function Page({ searchParams }: Props) {
  const get = await read(searchParams);
  const query = apiParams(get).toString();
  // Listings are fetched here so they are in the HTML. AI searches cost money, so they stay in the browser.
  const found = get("q") ? null : await searchListings(query);

  return (
    <HomeTheme>
      {found && found.items.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: found.items.map((p, i) => ({
              "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/properties/${p._id}`,
            })),
          }}
        />
      )}
      <Suspense>
        <PropertySearch
          initial={found ? { query, matches: found.items.map((property) => ({ property })), total: found.total } : undefined}
        />
      </Suspense>
    </HomeTheme>
  );
}
