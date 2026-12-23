"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { formatArea, formatPrice, typeLabel, type Property } from "@/lib/properties";

export default function PropertyCard({ property: p, large }: { property: Property; large?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const image = p.images?.[0];

  return (
    <motion.article
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={large ? "md:col-span-2" : ""}
    >
      <Link href={`/properties/${p._id}`} className="group block">
        <div
          ref={ref}
          className={`relative overflow-hidden bg-sky/50 ${large ? "aspect-[4/3] md:aspect-[16/10]" : "aspect-[4/5] rounded-t-[999px]"}`}
        >
          {image ? (
            <motion.div style={{ y }} className="absolute -inset-y-[8%] inset-x-0">
              <img
                src={image}
                alt={`${p.name}, ${p.configuration} in ${p.address?.city ?? p.city}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </motion.div>
          ) : (
            <p className="absolute inset-0 grid place-items-center text-kota">No photos yet</p>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
          <h3 className="text-2xl group-hover:text-brass">{p.name}</h3>
          <p className="text-lg font-semibold">{formatPrice(p)}</p>
        </div>
        <p className="mt-1 text-ink/65">
          {typeLabel[p.listingType]} in {p.address?.city ?? p.city}. {p.configuration}, {formatArea(p)}.
        </p>
      </Link>
    </motion.article>
  );
}
