export const SITE_NAME = "The Propertist";
export const SITE_DESCRIPTION =
  "Browse homes to buy, rent or lease across India. Compare price, carpet area and nearest station, then enquire with the listing agent.";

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
