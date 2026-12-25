import { API } from "@/lib/api";
import type { Property } from "@/lib/properties";

export type Query = { tab: string; location: string; configuration: string; budget: string };

const CR = 10000000;

// Sale budgets as worded in the design, and monthly ones for the Rent tab.
const saleBudgets: Record<string, [number?, number?]> = {
  "Under ₹ 1 Cr": [undefined, CR],
  "₹ 1 – 3 Cr": [CR, 3 * CR],
  "₹ 3 – 5 Cr": [3 * CR, 5 * CR],
  "₹ 5 Cr +": [5 * CR, undefined],
};
const rentBudgets: Record<string, [number?, number?]> = {
  "Under ₹ 25,000": [undefined, 25000],
  "₹ 25,000 – 50,000": [25000, 50000],
  "₹ 50,000 – 1 L": [50000, 100000],
  "₹ 1 L +": [100000, undefined],
};

export const budgetOptions = (rent: boolean) => [
  rent ? "Any rent" : "₹ 5 L – 10 Cr",
  ...Object.keys(rent ? rentBudgets : saleBudgets),
];

export async function searchProperties(q: Query, page: number, signal: AbortSignal) {
  const rent = q.tab === "Rent";
  const params = new URLSearchParams({ page: String(page), limit: "9", listingType: rent ? "RENT" : "SELL" });
  if (q.location) params.set("location", q.location);
  const bhk = parseInt(q.configuration, 10);
  if (bhk) params.set("bhk", String(bhk));
  const [min, max] = (rent ? rentBudgets : saleBudgets)[q.budget] ?? [];
  if (min !== undefined) params.set("minPrice", String(min));
  if (max !== undefined) params.set("maxPrice", String(max));

  const res = await fetch(`${API}/properties/all-properties?${params}`, { signal });
  if (!res.ok) throw new Error(`Listing service returned ${res.status}`);
  const json = await res.json();
  return {
    items: json.data as Property[],
    hasMore: Boolean(json.pagination?.hasNextPage),
    total: Number(json.pagination?.totalProperties ?? json.data.length),
  };
}
