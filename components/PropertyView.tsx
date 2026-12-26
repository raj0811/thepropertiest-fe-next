"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import EnquiryForm from "./EnquiryForm";
import { benefitLabel, formatArea, formatPrice, isSample, typeLabel, type Property, photosOf, photoAlt } from "@/lib/properties";

export default function PropertyView({ property: p }: { property: Property }) {
  const [shot, setShot] = useState(0);

  const agent = typeof p.agentId === "object" ? p.agentId : undefined;
  const images = photosOf(p);
  const facts: [string, string][] = [
    ["Size", p.configuration],
    ["Carpet area", formatArea(p)],
    ["Price", `${formatPrice(p)}${p.negotiable ? ", negotiable" : ""}`],
  ];
  if (p.nearestStation?.name)
    facts.push(["Nearest station", `${p.nearestStation.name}${p.nearestStation.distanceInKm != null ? `, ${p.nearestStation.distanceInKm} km` : ""}`]);
  if (p.propertyAgeType)
    facts.push([
      "Age",
      p.propertyAgeType === "NEW" ? "New build" : p.propertyAgeType === "UNDER_CONSTRUCTION" ? "Under construction" : `${p.propertyAgeInYears ?? "Some"} years old`,
    ]);

  return (
    <main className="wrap pb-24 pt-24">
      <Link href="/properties" className="text-sm font-medium underline underline-offset-4">All properties</Link>
      {isSample(p._id) && <p className="mt-4 border-l-2 border-brass pl-3 text-sm">This is a sample home, not a real listing.</p>}
      <h1 className="mt-4 text-4xl sm:text-6xl">{p.name}</h1>
      <p className="mt-2 text-lg text-ink/70">
        {typeLabel[p.listingType]}. {[p.address?.address, p.address?.city, p.address?.state, p.address?.pincode].filter(Boolean).join(", ")}
      </p>

      {images.length > 0 && (
        <div className="mt-8">
          <div className="relative aspect-[4/3] overflow-hidden bg-sky/40 md:aspect-[21/10]">
            <AnimatePresence initial={false}>
              <motion.img
                key={images[shot]}
                src={images[shot]}
                alt={photoAlt(p, shot)}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            </AnimatePresence>
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto p-1">
              {images.map((src, i) => (
                <button key={src} onClick={() => setShot(i)} aria-label={`Show photo ${i + 1}`} aria-pressed={i === shot}
                  className={`h-20 w-28 shrink-0 overflow-hidden border-2 ${i === shot ? "border-brass" : "border-transparent opacity-60"}`}>
                  <img src={src} alt={photoAlt(p, i)} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-14 grid gap-14 lg:grid-cols-2">
        <div>
          <dl className="divide-y divide-ink/15 border-y border-ink/15">
            {facts.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-6 py-4">
                <dt className="text-ink/65">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-prose whitespace-pre-line text-lg leading-relaxed">{p.description}</p>
          {!!p.benefits?.length && <p className="mt-6"><strong>Comes with:</strong> {p.benefits.map((b) => benefitLabel[b] ?? b).join(", ")}.</p>}
          {p.googleMapLocation?.startsWith("http") && (
            <a href={p.googleMapLocation} target="_blank" rel="noopener noreferrer" className="mt-6 inline-block font-semibold underline">Open in Google Maps</a>
          )}
        </div>

        <aside id="enquire" className="scroll-mt-24">
          <h2 className="text-3xl">Ask about this home</h2>
          {agent?.name && <p className="mt-2 text-ink/70">Listed by {agent.name}{agent.phone ? `, ${agent.phone}` : ""}</p>}
          <div className="mt-6">
            {isSample(p._id) ? <p>Enquiries open once real listings are available.</p> : <EnquiryForm propertyId={p._id} />}
          </div>
        </aside>
      </div>
    </main>
  );
}
