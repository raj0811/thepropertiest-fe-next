import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import PropertyView from "@/components/PropertyView";
import { formatArea, formatPrice, isSample, samples, typeLabel, photosOf } from "@/lib/properties";
import { getProperty } from "@/lib/server";
import { openGraph, SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

const load = async (id: string) => (isSample(id) ? samples.find((s) => s._id === id) ?? null : getProperty(id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await load(id);
  if (!p) notFound();

  const city = p.address?.city ?? p.city;
  const title = `${p.name}: ${p.configuration} ${typeLabel[p.listingType].toLowerCase()} in ${city}`;
  const description = `${formatPrice(p)}, ${formatArea(p)} carpet area. ${p.description}`.replace(/\s+/g, " ").slice(0, 160);
  const url = `/properties/${p._id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    // Sample homes are placeholders and must not appear in search results.
    robots: isSample(p._id) ? { index: false, follow: true } : undefined,
    openGraph: { ...openGraph, title, description, url, images: photosOf(p).length ? photosOf(p).slice(0, 4) : openGraph.images },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const p = await load(id);
  if (!p) notFound();

  const url = `${SITE_URL}/properties/${p._id}`;
  return (
    <>
      {!isSample(p._id) && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "RealEstateListing",
                name: p.name,
                description: p.description,
                url,
                image: photosOf(p),
                offers: {
                  "@type": "Offer",
                  price: p.estimatedPrice,
                  priceCurrency: "INR",
                  businessFunction: `http://purl.org/goodrelations/v1#${p.listingType === "SELL" ? "Sell" : "LeaseOut"}`,
                },
                contentLocation: {
                  "@type": "Place",
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: p.address?.address,
                    addressLocality: p.address?.city ?? p.city,
                    addressRegion: p.address?.state,
                    postalCode: p.address?.pincode,
                    addressCountry: "IN",
                  },
                },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Homes", item: `${SITE_URL}/` },
                  { "@type": "ListItem", position: 2, name: p.name, item: url },
                ],
              },
            ],
          }}
        />
      )}
      <PropertyView key={p._id} property={p} />
    </>
  );
}
