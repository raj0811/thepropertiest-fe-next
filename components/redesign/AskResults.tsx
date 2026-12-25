"use client";

import { API } from "@/lib/api";
import { useEffect, useRef, useState } from "react";
import { formatArea, formatPrice, typeLabel, type Property } from "@/lib/properties";

type Answer = {
  summary: string;
  outsideArea: boolean;
  results: { property: Property; has: string[]; lacks: string[]; unknown: string[] }[];
};

const fallback = "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80";

/** Results for a request written in plain words. */
export default function AskResults({ text }: { text: string }) {
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const top = useRef<HTMLElement>(null);

  useEffect(() => {
    top.current?.scrollIntoView();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setAnswer(null);
    // Waiting a tick keeps a repeated effect run from paying for the search twice.
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/search/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: text }),
          signal: controller.signal,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json) throw new Error(json?.message ?? "The search didn’t finish.");
        setAnswer(json);
      } catch (e) {
        if (!controller.signal.aborted) setError((e as Error).message);
      }
    });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, retry]);

  let heading = "Looking for your home…";
  if (error) heading = "We couldn’t search";
  else if (answer) {
    const n = answer.results.length;
    heading = n ? `${n} ${n === 1 ? "match" : "matches"}${answer.outsideArea ? " in other areas" : ""}` : "No homes match";
  }

  return (
    <section ref={top} className="pad" style={{ scrollMarginTop: 80, paddingTop: 40, paddingBottom: 40 }}>
      <div className="pr-wrap">
        <div className="head" style={{ marginBottom: 32 }}>
          <div>
            <span className="eyebrow">You asked: {text}</span>
            <h2 aria-live="polite">{heading}</h2>
          </div>
          {error && <p>{error}</p>}
          {error && (
            <button className="pr-btn btn-ghost" onClick={() => setRetry((n) => n + 1)}>Try again</button>
          )}
          {answer?.summary && <p>{answer.summary}</p>}
        </div>

        <div className="news">
          {answer?.results.map(({ property: p, has, lacks, unknown }) => (
            <a className="post" key={p._id} href={`/properties/${p._id}`}>
              <div className="pimg">
                <div style={{ backgroundImage: `url(${JSON.stringify(p.images?.[0] ?? fallback)})` }} />
                {!p.images?.[0] && <span className="tag">Photo coming soon</span>}
              </div>
              <div className="pm">
                {typeLabel[p.listingType]} <span>{p.address?.address}</span>
              </div>
              <h3>{p.name}</h3>
              <p style={{ margin: "10px 0", color: "var(--muted)" }}>
                {formatPrice(p)} · {p.configuration} · {formatArea(p)}
              </p>
              {has.length > 0 && <p style={{ color: "var(--gold-2)" }}>✓ {has.join(", ")}</p>}
              {lacks.length > 0 && <p>✕ Not offered: {lacks.join(", ")}</p>}
              {unknown.length > 0 && <p style={{ color: "var(--muted)" }}>Ask the agent: {unknown.join(", ")}</p>}
            </a>
          ))}
        </div>
        {answer && answer.results.length > 0 && (
          <p style={{ marginTop: 30, color: "var(--muted)", fontSize: 13 }}>
            Matched by AI from listing details. Confirm everything with the agent.
          </p>
        )}
      </div>
    </section>
  );
}
