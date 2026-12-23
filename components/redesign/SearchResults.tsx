"use client";

import { useEffect, useRef, useState } from "react";
import { formatArea, formatPrice, typeLabel, type Property } from "@/lib/properties";
import { searchProperties, type Query } from "./search";

// Used when a listing has no photo of its own.
const fallback = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80";

export default function SearchResults({ query }: { query: Query }) {
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Property[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const top = useRef<HTMLElement>(null);
  const agents = query.tab === "Find Agent";

  useEffect(() => {
    top.current?.scrollIntoView();
  }, []);

  useEffect(() => {
    if (agents) return;
    const controller = new AbortController();
    setStatus("loading");
    searchProperties(query, page, controller.signal)
      .then((res) => {
        setItems((old) => (page === 1 ? res.items : [...old, ...res.items]));
        setHasMore(res.hasMore);
        setTotal(res.total);
        setStatus("ready");
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        console.warn(e);
        setStatus("error");
      });
    return () => controller.abort();
  }, [query, page, retry, agents]);

  let heading = "Searching…";
  if (agents) heading = "Agent search isn’t available yet";
  else if (status === "error") heading = "We couldn’t load properties";
  else if (status === "ready") heading = total ? `${total} ${total === 1 ? "property" : "properties"} found` : "No properties match";

  return (
    <section ref={top} className="pad" style={{ scrollMarginTop: 80, paddingTop: 40, paddingBottom: 40 }}>
      <div className="pr-wrap">
        <div className="head" style={{ marginBottom: 32 }}>
          <div>
            <span className="eyebrow">Search results</span>
            <h2 aria-live="polite">{heading}</h2>
          </div>
          {!agents && status === "ready" && !total && <p>Try a wider budget, another locality or any BHK.</p>}
          {status === "error" && (
            <button className="pr-btn btn-ghost" onClick={() => setRetry((n) => n + 1)}>Try again</button>
          )}
        </div>

        {!agents && (
          <div className="news">
            {items.map((p) => (
              <a className="post" key={p._id} href={`/properties/${p._id}`}>
                <div className="pimg">
                  <div style={{ backgroundImage: `url(${JSON.stringify(p.images?.[0] ?? fallback)})` }} />
                  {!p.images?.[0] && <span className="tag">Photo coming soon</span>}
                </div>
                <div className="pm">
                  {typeLabel[p.listingType]} <span>{p.address?.city ?? p.city}</span>
                </div>
                <h3>{p.name}</h3>
                <p style={{ marginTop: 10, color: "var(--muted)" }}>
                  {formatPrice(p)} · {p.configuration} · {formatArea(p)}
                </p>
              </a>
            ))}
          </div>
        )}

        {!agents && hasMore && status !== "error" && (
          <div style={{ textAlign: "center", marginTop: 50 }}>
            <button className="pr-btn btn-ghost" disabled={status === "loading"} onClick={() => setPage((n) => n + 1)}>
              Show more
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
