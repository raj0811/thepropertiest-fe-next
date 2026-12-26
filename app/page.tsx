import type { Metadata, Viewport } from "next";
import Redesign from "@/components/redesign/Redesign";
import JsonLd from "@/components/JsonLd";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION },
            {
              "@type": "RealEstateAgent",
              name: SITE_NAME,
              alternateName: ["Propertist", "ThePropertist"],
              url: SITE_URL,
              logo: `${SITE_URL}/images/logo.png`,
              image: `${SITE_URL}/images/h2.jpg`,
              description: SITE_DESCRIPTION,
              areaServed: ["Mumbai", "Thane", "Navi Mumbai", "Pune"],
            },
          ],
        }}
      />
      <Redesign />
    </>
  );
}
