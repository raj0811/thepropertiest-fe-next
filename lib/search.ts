// The search page keeps everything in its address, so a search can be shared and reloaded.
export type Tab = "buy" | "rent" | "lease" | "all";

export const listingTypeOf: Record<Tab, string> = { buy: "SELL", rent: "RENT", lease: "LEASE", all: "" };

export const sizes = ["1RK", "1", "2", "3", "4", "5"];
export const sizeLabel = (size: string) => (size === "1RK" ? "1 RK" : `${size} BHK`);

export function searchHref(values: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([k, v]) => v !== undefined && v !== "" && params.set(k, String(v)));
  const query = params.toString();
  return query ? `/properties?${query}` : "/properties";
}

export const PAGE_SIZE = 10;

/** The listing service query for a search page address. Used on the server and in the browser. */
export function apiParams(get: (key: string) => string | null | undefined) {
  const tab = get("tab");
  const params = new URLSearchParams({
    page: String(Math.max(Number(get("page")) || 1, 1)),
    limit: String(PAGE_SIZE),
    sort: get("sort") ?? "newest",
  });
  const type = tab && tab in listingTypeOf ? listingTypeOf[tab as Tab] : "";
  if (type) params.set("listingType", type);
  for (const [from, to] of [["location", "location"], ["bhk", "bhk"], ["min", "minPrice"], ["max", "maxPrice"]]) {
    const value = get(from);
    if (value) params.set(to, value);
  }
  return params;
}
