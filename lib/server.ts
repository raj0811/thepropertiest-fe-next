// Server-only fetching, so listings are in the HTML that search engines receive.
import { cache } from "react";
import type { Property } from "./properties";

export const BACKEND = process.env.BACKEND_URL ?? "http://property-env.eba-dhsg3mry.ap-south-1.elasticbeanstalk.com";

const get = (path: string) =>
  fetch(`${BACKEND}${path}`, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });

/** null means the listing service could not be reached. */
export async function listProperties(page = 1, limit = 9) {
  try {
    const res = await get(`/properties/all-properties?page=${page}&limit=${limit}`);
    if (!res.ok) return null;
    const json = await res.json();
    return { items: json.data as Property[], hasMore: Boolean(json.pagination?.hasNextPage) };
  } catch {
    return null;
  }
}

/** null means no such property. Throws on outages so a live page is never reported as gone. */
export const getProperty = cache(async (id: string): Promise<Property | null> => {
  const res = await get(`/properties/get/${encodeURIComponent(id)}`);
  // The API answers 400 for unknown or malformed ids.
  if (res.status === 400 || res.status === 404) return null;
  if (!res.ok) throw new Error(`Listing service returned ${res.status}`);
  return (await res.json()).data;
});

/** One page of a search. null means the listing service could not be reached. */
export const searchListings = cache(async (query: string) => {
  try {
    const res = await get(`/properties/all-properties?${query}`);
    if (!res.ok) return null;
    const json = await res.json();
    const items = json.data as Property[];
    return { items, total: Number(json.pagination?.totalProperties ?? items.length) };
  } catch {
    return null;
  }
});
