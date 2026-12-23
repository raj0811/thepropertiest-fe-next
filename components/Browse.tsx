"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useState } from "react";
import PropertyCard from "./PropertyCard";
import { emptyFilters, fetchProperties, filterSamples, type Filters, type Property } from "@/lib/properties";

const tabs: [Filters["listingType"], string][] = [["", "All"], ["SELL", "Buy"], ["RENT", "Rent"], ["LEASE", "Lease"]];

const budgets = {
  RENT: [["25000", "Up to ₹25,000"], ["50000", "Up to ₹50,000"], ["100000", "Up to ₹1 L"]],
  other: [["5000000", "Up to ₹50 L"], ["10000000", "Up to ₹1 Cr"], ["30000000", "Up to ₹3 Cr"], ["50000000", "Up to ₹5 Cr"]],
};

interface Props {
  initial: { items: Property[]; hasMore: boolean } | null;
  filters: Filters;
  onChange: (f: Filters) => void;
}

export default function Browse({ initial, filters, onChange }: Props) {
  const [items, setItems] = useState<Property[]>(initial?.items ?? []);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initial?.hasMore ?? false);
  const [status, setStatus] = useState<"loading" | "ready" | "offline" | "error">("loading");
  const [sort, setSort] = useState("newest");
  const [retry, setRetry] = useState(0);

  const set = (patch: Partial<Filters>) => {
    setPage(1);
    onChange({ ...filters, ...patch });
  };

  useEffect(() => setPage(1), [filters]);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    const timer = setTimeout(async () => {
      try {
        const res = await fetchProperties(filters, page, controller.signal);
        setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items.filter((n) => !prev.some((o) => o._id === n._id))]));
        setHasMore(res.hasMore);
        setStatus("ready");
      } catch (e) {
        if (controller.signal.aborted) return;
        console.error(e);
        if (page === 1) {
          setItems(filterSamples(filters));
          setHasMore(false);
          setStatus("offline");
        } else setStatus("error");
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters, page, retry]);

  const sorted =
    sort === "newest" ? items : [...items].sort((a, b) => (sort === "low" ? 1 : -1) * (a.estimatedPrice - b.estimatedPrice));
  const dirty = Object.values(filters).some(Boolean);

  return (
    <section id="homes" className="wrap scroll-mt-16 py-24">
      <h2 className="max-w-2xl text-4xl sm:text-6xl">Homes open for enquiry</h2>

      <div className="mt-10 flex gap-1 overflow-x-auto" role="group" aria-label="Listing type">
        {tabs.map(([value, label]) => (
          <button
            key={label}
            onClick={() => set({ listingType: value, maxPrice: "" })}
            aria-pressed={filters.listingType === value}
            className={`relative rounded-full px-6 py-2 font-medium ${filters.listingType === value ? "text-plaster" : "hover:bg-ink/5"}`}
          >
            {filters.listingType === value && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-kota" />}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-medium">
          City, area or pincode
          <input className="field" value={filters.location} onChange={(e) => set({ location: e.target.value })} placeholder="Anywhere" />
        </label>
        <label className="text-sm font-medium">
          Bedrooms
          <select className="field" value={filters.bhk} onChange={(e) => set({ bhk: e.target.value })}>
            <option value="">Any size</option>
            {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} BHK</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          Budget
          <select className="field" value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })}>
            <option value="">Any price</option>
            {budgets[filters.listingType === "RENT" ? "RENT" : "other"].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          Order
          <select className="field" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </label>
      </div>

      <div className="mt-6 flex min-h-6 flex-wrap items-center gap-4 text-sm text-ink/70" aria-live="polite">
        {status === "loading" && <p>Looking for homes…</p>}
        {status === "offline" && (
          <p className="border-l-2 border-brass pl-3">
            The listing service can’t be reached, so these are sample homes.{" "}
            <button className="font-semibold underline" onClick={() => setRetry((n) => n + 1)}>Try again</button>
          </p>
        )}
        {status === "error" && (
          <p>
            More homes didn’t load.{" "}
            <button className="font-semibold underline" onClick={() => setRetry((n) => n + 1)}>Try again</button>
          </p>
        )}
        {dirty && <button className="font-semibold underline" onClick={() => onChange(emptyFilters)}>Clear filters</button>}
      </div>

      <LayoutGroup>
        <div className="mt-8 grid items-start gap-x-8 gap-y-14 sm:grid-cols-2 md:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {sorted.map((p, i) => <PropertyCard key={p._id} property={p} large={i === 0 && sorted.length > 1} />)}
          </AnimatePresence>
        </div>
      </LayoutGroup>

      {status !== "loading" && sorted.length === 0 && (
        <p className="py-16 text-center text-xl">No homes match these filters. Try a wider budget or another area.</p>
      )}
      {hasMore && (
        <div className="mt-14 text-center">
          <button className="btn" disabled={status === "loading"} onClick={() => setPage((n) => n + 1)}>Show more homes</button>
        </div>
      )}
    </section>
  );
}
