import { API } from "@/lib/api";
export type ListingType = "SELL" | "RENT" | "LEASE" | "NOT_SURE";

export type PropertyStatus = "AVAILABLE" | "RENTED" | "SOLD" | "INACTIVE";

export interface Property {
  _id: string;
  name: string;
  city: string;
  address: { address: string; city: string; state: string; pincode: string };
  listingType: ListingType;
  carpetArea: number;
  carpetAreaUnit?: "SQ_FT" | "SQ_METER";
  configuration: string;
  benefits?: string[];
  nearestStation?: { name?: string; distanceInKm?: number };
  description: string;
  mainImage?: string;
  images?: string[];
  estimatedPrice: number;
  negotiable?: boolean;
  propertyAgeType?: "NEW" | "UNDER_CONSTRUCTION" | "EXISTING";
  propertyAgeInYears?: number;
  googleMapLocation?: string;
  status?: PropertyStatus;
  agentId?: { name?: string; email?: string; phone?: string } | string;
}

export interface Filters {
  listingType: "" | "SELL" | "RENT" | "LEASE";
  location: string;
  bhk: string;
  maxPrice: string;
}

export const emptyFilters: Filters = { listingType: "", location: "", bhk: "", maxPrice: "" };

export const typeLabel: Record<ListingType, string> = {
  SELL: "For sale",
  RENT: "For rent",
  LEASE: "For lease",
  NOT_SURE: "Open to offers",
};

export const statusLabel: Record<PropertyStatus, string> = {
  AVAILABLE: "Available",
  RENTED: "Rented",
  SOLD: "Sold",
  INACTIVE: "Inactive",
};

export const benefitLabel: Record<string, string> = {
  GATED_SOCIETY: "Gated society",
  GYM: "Gym",
  POOL: "Swimming pool",
  PARK: "Park",
};

export function formatPrice(p: Pick<Property, "estimatedPrice" | "listingType">) {
  const n = p.estimatedPrice;
  const short = (v: number) => v.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  const amount =
    n >= 1e7 ? `₹${short(n / 1e7)} Cr` : n >= 1e5 ? `₹${short(n / 1e5)} L` : `₹${n.toLocaleString("en-IN")}`;
  return p.listingType === "RENT" ? `${amount} a month` : amount;
}

export const formatArea = (p: Property) =>
  `${p.carpetArea.toLocaleString("en-IN")} ${p.carpetAreaUnit === "SQ_METER" ? "sq m" : "sq ft"}`;

/** Every photo, main one first. Older listings have no main photo, so their first one leads. */
export const photosOf = (p: Pick<Property, "mainImage" | "images">) =>
  p.mainImage ? [p.mainImage, ...(p.images ?? []).filter((url) => url !== p.mainImage)] : (p.images ?? []);

export const isSample = (id: string) => id.startsWith("sample-");

const make = (
  i: number, name: string, locality: string, city: string, state: string, listingType: ListingType,
  configuration: string, carpetArea: number, estimatedPrice: number, images: number[], benefits: string[],
): Property => ({
  _id: `sample-${i}`,
  name, city, listingType, configuration, carpetArea, estimatedPrice, benefits,
  address: { address: locality, city, state, pincode: "" },
  images: images.map((n) => `/images/h${n}.jpg`),
  description:
    "A sample listing that shows how a home appears on this site. Real listings replace it as soon as the property service responds.",
});

// Shown only when the property service cannot be reached.
export const samples: Property[] = [
  make(1, "Palm Court Villa", "Sopan Baug", "Pune", "Maharashtra", "SELL", "4BHK", 3200, 42500000, [1, 4, 5], ["POOL", "GATED_SOCIETY"]),
  make(2, "The Gulmohar House", "Jubilee Hills", "Hyderabad", "Telangana", "SELL", "3BHK", 2450, 31000000, [2, 4], ["PARK"]),
  make(3, "Sunlit Loft", "Indiranagar", "Bengaluru", "Karnataka", "RENT", "1BHK", 640, 38000, [8, 5], ["GYM"]),
  make(4, "Harbour View Residences", "Worli", "Mumbai", "Maharashtra", "LEASE", "2BHK", 980, 8500000, [6, 4], ["GYM", "POOL"]),
  make(5, "Courtyard Villa", "Assagao", "Goa", "Goa", "SELL", "3BHK", 2100, 27500000, [7, 3], ["POOL"]),
  make(6, "Banyan Terrace", "Vasant Kunj", "Delhi", "Delhi", "RENT", "2BHK", 1150, 62000, [5, 8], ["GATED_SOCIETY", "PARK"]),
];

export function filterSamples(f: Filters) {
  const q = f.location.trim().toLowerCase();
  return samples.filter(
    (p) =>
      (!f.listingType || p.listingType === f.listingType) &&
      (!f.bhk || p.configuration === `${f.bhk}BHK`) &&
      (!f.maxPrice || p.estimatedPrice <= Number(f.maxPrice)) &&
      (!q || `${p.city} ${p.address.address} ${p.address.state}`.toLowerCase().includes(q)),
  );
}

export async function fetchProperties(f: Filters, page: number, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), limit: "9" });
  Object.entries(f).forEach(([k, v]) => v.trim() && params.set(k, v.trim()));
  const res = await fetch(`${API}/properties/all-properties?${params}`, { signal });
  if (!res.ok) throw new Error(`Listing service returned ${res.status}`);
  const json = await res.json();
  return { items: json.data as Property[], hasMore: Boolean(json.pagination?.hasNextPage), total: json.pagination?.totalProperties as number };
}

/** Alt text for a listing photo: what it is and where, as a person would search for it. */
export function photoAlt(p: Property, n = 0) {
  const what = p.listingType === "NOT_SURE" ? "property" : `property ${typeLabel[p.listingType].toLowerCase()}`;
  const where = [p.address?.address, p.address?.city ?? p.city].filter(Boolean).join(", ");
  return `${p.name}, ${p.configuration} ${what} in ${where}${n ? `, photo ${n + 1}` : ""}`;
}
