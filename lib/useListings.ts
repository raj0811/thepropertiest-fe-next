"use client";

import { useEffect, useState } from "react";
import { emptyFilters, fetchProperties, filterSamples, type Filters, type Property } from "@/lib/properties";

// Starts from the server-rendered homes, then loads, pages and falls back to samples.
export function useListings(initial: { items: Property[]; hasMore: boolean } | null) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [items, setItems] = useState<Property[]>(initial?.items ?? []);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initial?.hasMore ?? false);
  const [status, setStatus] = useState<"loading" | "ready" | "offline" | "error">("loading");
  const [retry, setRetry] = useState(0);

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
        console.warn(e);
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

  return {
    filters, items, hasMore, status,
    update: (patch: Partial<Filters>) => { setPage(1); setFilters((f) => ({ ...f, ...patch })); },
    clear: () => { setPage(1); setFilters(emptyFilters); },
    more: () => setPage((n) => n + 1),
    tryAgain: () => setRetry((n) => n + 1),
  };
}
