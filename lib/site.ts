export const SITE_NAME = "The Propertist";
export const SITE_TITLE = "The Propertist: Mumbai Property for Sale, Rent & Lease";
export const SITE_DESCRIPTION =
  "The Propertist lists Mumbai property to buy, rent and lease, with homes in Thane, Navi Mumbai and Pune too. Compare price, BHK and carpet area, then contact the agent.";
export const SITE_KEYWORDS = [
  "The Propertist", "Propertist", "Mumbai property", "property in Mumbai", "flats for sale in Mumbai",
  "flats for rent in Mumbai", "property in Thane", "property in Navi Mumbai", "real estate agents in Mumbai",
];

// Public address of this site. Canonical links, the sitemap and share previews are built from it.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");

export const openGraph = {
  siteName: SITE_NAME,
  locale: "en_IN",
  type: "website" as const,
  images: ["/images/h2.jpg"],
};
