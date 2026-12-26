"use client";

import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { BreadcrumbItem, Breadcrumbs } from "@astryxdesign/core/Breadcrumbs";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { HStack } from "@astryxdesign/core/HStack";
import { Pagination } from "@astryxdesign/core/Pagination";
import { Selector } from "@astryxdesign/core/Selector";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { Slider } from "@astryxdesign/core/Slider";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { Token } from "@astryxdesign/core/Token";
import { VStack } from "@astryxdesign/core/VStack";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { API } from "@/lib/api";
import { formatArea, formatPrice, typeLabel, type Property, photosOf, photoAlt } from "@/lib/properties";
import { apiParams, PAGE_SIZE, searchHref, sizeLabel, sizes, type Tab } from "@/lib/search";

type Match = { property: Property; has?: string[]; lacks?: string[]; unknown?: string[] };
type Results = { matches: Match[]; total: number; summary?: string; outsideArea?: boolean };

const ageLabel = { NEW: "New", UNDER_CONSTRUCTION: "Under construction", EXISTING: "Ready to move" };

// Monthly figures for renting, sale prices otherwise. The top of the scale means "no upper limit".
const budgetScale = { buy: { max: 100000000, step: 500000 }, rent: { max: 200000, step: 5000 } };

const rupees = (n: number) =>
  n >= 1e7 ? `₹${+(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${+(n / 1e5).toFixed(2)} L` : `₹${n.toLocaleString("en-IN")}`;

async function ask(query: string, signal: AbortSignal): Promise<Results> {
  const res = await fetch(`${API}/search/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error(json?.message ?? "The search didn’t finish.");
  return { matches: json.results, total: json.results.length, summary: json.summary, outsideArea: json.outsideArea };
}

async function list(params: URLSearchParams, signal: AbortSignal): Promise<Results> {
  const res = await fetch(`${API}/properties/all-properties?${params}`, { signal });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) throw new Error(json?.message ?? `Listing service returned ${res.status}`);
  return {
    matches: (json.data as Property[]).map((property) => ({ property })),
    total: json.pagination?.totalProperties ?? json.data.length,
  };
}

/** `initial` is what the server already fetched for `query`. */
export default function PropertySearch({ initial }: { initial?: Results & { query: string } }) {
  const router = useRouter();
  const current = useSearchParams();
  const tabParam = current.get("tab");
  const tab: Tab = tabParam === "buy" || tabParam === "rent" || tabParam === "lease" ? tabParam : "all";
  const location = current.get("location") ?? "";
  const bhk = current.get("bhk")?.split(",").filter(Boolean) ?? [];
  const min = Number(current.get("min")) || 0;
  const max = Number(current.get("max")) || 0;
  const sort = current.get("sort") ?? "newest";
  const page = Math.max(Number(current.get("page")) || 1, 1);
  const question = current.get("q") ?? "";

  const [text, setText] = useState(question || location);
  useEffect(() => setText(question || location), [question, location]);

  // Any change of filter starts again from the first page.
  const go = (change: Record<string, string | number | undefined>) =>
    router.push(searchHref({ ...Object.fromEntries(current), page: undefined, q: undefined, ...change }), { scroll: false });

  const [results, setResults] = useState<Results | null>(initial ?? null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const key = current.toString();

  useEffect(() => {
    const controller = new AbortController();
    const params = apiParams((name) => current.get(name));
    setError("");
    if (!question && !retry && initial?.query === params.toString()) {
      setResults(initial);
      return;
    }
    setResults(null);
    // Waiting a tick keeps a repeated effect run from paying for an AI search twice.
    const timer = setTimeout(() => {
      (question ? ask(question, controller.signal) : list(params, controller.signal))
        .then(setResults)
        .catch((e: Error) => !controller.signal.aborted && setError(e.message));
    });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // The address holds every input of this search.
  }, [key, retry]);

  const what = tab === "buy" ? " for sale" : tab === "rent" ? " for rent" : tab === "lease" ? " for lease" : "";
  let heading = "Searching…";
  if (error) heading = "We couldn’t load properties";
  else if (results) {
    const n = results.total;
    heading = question
      ? `${n} ${n === 1 ? "match" : "matches"}${results.outsideArea ? " in other areas" : ""} for “${question}”`
      : `${n} ${n === 1 ? "property" : "properties"}${what}${location ? ` in ${location}` : ""}`;
  }

  return (
    <VStack as="main" gap={5} className="wrap pb-24 pt-24">
      <Breadcrumbs>
        <BreadcrumbItem href="/" as={Link}>Home</BreadcrumbItem>
        <BreadcrumbItem isCurrent>Properties</BreadcrumbItem>
      </Breadcrumbs>

      <HStack as="form" gap={2} wrap="wrap" vAlign="end" onSubmit={(e: React.FormEvent) => { e.preventDefault(); go({ location: text.trim() }); }}>
        <VStack className="min-w-64 flex-1">
          <TextInput
            label="Search"
            isLabelHidden
            size="lg"
            startIcon="search"
            placeholder="Locality, city, pincode or project name"
            value={text}
            onChange={setText}
            hasClear
          />
        </VStack>
        <Button label="Search" type="submit" variant="primary" size="lg" />
        <Button label="Ask AI" size="lg" tooltip="Describe the home you want in your own words" isDisabled={text.trim().length < 3}
          onClick={() => router.push(searchHref({ q: text.trim().slice(0, 300) }))} />
      </HStack>

      <HStack justify="between" align="center" wrap="wrap" gap={3}>
        <Heading level={1} textWrap="balance" aria-live="polite">{heading}</Heading>
        {!question && (
          <Selector
            label="Sort by"
            isLabelHidden
            value={sort}
            onChange={(value) => go({ sort: value === "newest" ? undefined : (value ?? undefined) })}
            options={[
              { value: "newest", label: "Newest first" },
              { value: "price_asc", label: "Price: low to high" },
              { value: "price_desc", label: "Price: high to low" },
            ]}
          />
        )}
      </HStack>

      <HStack gap={5} align="start" className="flex-col lg:flex-row">
        <VStack className="w-full lg:w-72 lg:shrink-0">
          {question ? (
            <Card>
              <VStack gap={3} hAlign="start">
                <Text color="secondary">These are AI matches. Filters apply to a normal search.</Text>
                <Button label="Back to all properties" onClick={() => router.push("/properties")} />
              </VStack>
            </Card>
          ) : (
            <Card>
              <VStack gap={5}>
                <Heading level={3}>Narrow down your search</Heading>

                <VStack gap={2}>
                  <Text weight="semibold">I’m looking to</Text>
                  <ToggleButtonGroup
                    label="Listing type"
                    value={tab}
                    // Budgets differ between buying and renting, so they start again.
                    onChange={(value) => value && go({ tab: value === "all" ? undefined : String(value), min: undefined, max: undefined })}
                  >
                    <ToggleButton label="All" value="all" />
                    <ToggleButton label="Buy" value="buy" />
                    <ToggleButton label="Rent" value="rent" />
                    <ToggleButton label="Lease" value="lease" />
                  </ToggleButtonGroup>
                </VStack>

                <VStack gap={2}>
                  <Text weight="semibold">Bedrooms</Text>
                  <HStack gap={2} wrap="wrap">
                    {sizes.map((size) => (
                      <ToggleButton
                        key={size}
                        label={sizeLabel(size)}
                        isPressed={bhk.includes(size)}
                        onPressedChange={(on) => go({ bhk: (on ? [...bhk, size] : bhk.filter((s) => s !== size)).join(",") })}
                      />
                    ))}
                  </HStack>
                </VStack>

                {tab === "buy" || tab === "rent" ? (
                  <Budget key={`${tab}-${min}-${max}`} tab={tab} min={min} max={max}
                    onPick={(low, high) => go({ min: low || undefined, max: high || undefined })} />
                ) : (
                  <Text type="supporting" color="secondary">Choose Buy or Rent to set a budget.</Text>
                )}

                <Button label="Clear all filters" variant="ghost" onClick={() => router.push("/properties", { scroll: false })} />
              </VStack>
            </Card>
          )}
        </VStack>

        <VStack gap={4} className="w-full min-w-0 flex-1">
          {results?.summary && <Text color="secondary">{results.summary}</Text>}
          {!results && !error && [0, 1, 2].map((i) => <Skeleton key={i} height={220} index={i} />)}
          {error && (
            <EmptyState title="We couldn’t load properties" description={error}
              actions={<Button label="Try again" onClick={() => setRetry((n) => n + 1)} />} />
          )}
          {results && !results.matches.length && (
            <EmptyState title="No properties match" description="Try a wider budget, another locality or any number of bedrooms." />
          )}
          {results?.matches.map((match) => <Listing key={match.property._id} {...match} />)}
          {!question && results && results.total > PAGE_SIZE && (
            <Pagination page={page} totalItems={results.total} pageSize={PAGE_SIZE}
              onChange={(next) => router.push(searchHref({ ...Object.fromEntries(current), page: next }))} />
          )}
        </VStack>
      </HStack>
    </VStack>
  );
}

function Budget({ tab, min, max, onPick }: { tab: "buy" | "rent"; min: number; max: number; onPick: (min: number, max: number) => void }) {
  const scale = budgetScale[tab];
  const [range, setRange] = useState<[number, number]>([Math.min(min, scale.max), max ? Math.min(max, scale.max) : scale.max]);
  const top = (n: number) => (n >= scale.max ? `${rupees(scale.max)}+` : rupees(n));

  return (
    <VStack gap={2}>
      <Text weight="semibold">{tab === "rent" ? "Monthly rent" : "Budget"}</Text>
      <Slider
        label={tab === "rent" ? "Monthly rent" : "Budget"}
        isLabelHidden
        min={0}
        max={scale.max}
        step={scale.step}
        value={range}
        onChange={(value: [number, number]) => setRange(value)}
        onChangeEnd={([low, high]: [number, number]) => onPick(low, high >= scale.max ? 0 : high)}
        formatValue={top}
      />
      <Text hasTabularNumbers>{rupees(range[0])} to {top(range[1])}</Text>
    </VStack>
  );
}

function Listing({ property: p, has = [], lacks = [], unknown = [] }: Match) {
  const href = `/properties/${p._id}`;
  // A stored link can be dead, so a photo that fails to load counts as none.
  const [broken, setBroken] = useState(false);
  const image = broken ? undefined : photosOf(p)[0];
  const facts = [
    ["Bedrooms", p.configuration],
    ["Carpet area", formatArea(p)],
    ["Property status", p.propertyAgeType ? ageLabel[p.propertyAgeType] : "Ask the agent"],
  ];

  return (
    <Card padding={0}>
      <HStack align="stretch" className="flex-col sm:flex-row">
        <VStack className="w-full sm:w-72 sm:shrink-0">
          <AspectRatio ratio={4 / 3} fit="cover">
            {image ? <img src={image} alt={photoAlt(p)} loading="lazy" onError={() => setBroken(true)}
              // The error can fire before React is listening.
              ref={(img) => { if (img?.complete && !img.naturalWidth) setBroken(true); }} /> : <VStack hAlign="center" vAlign="center"><Text color="secondary">No photo yet</Text></VStack>}
          </AspectRatio>
        </VStack>
        <VStack gap={3} padding={4} className="min-w-0 flex-1">
          <HStack gap={2} align="center" wrap="wrap">
            <Heading level={2}>
              <Link href={href}>{p.name}</Link>
            </Heading>
            <Token label={typeLabel[p.listingType]} color="orange" size="sm" />
          </HStack>
          <Text color="secondary">{[p.address?.address, p.address?.city ?? p.city].filter(Boolean).join(", ")}</Text>
          <HStack gap={6} wrap="wrap">
            {facts.map(([name, value]) => (
              <VStack key={name}>
                <Text type="supporting" color="secondary">{name}</Text>
                <Text weight="semibold">{value}</Text>
              </VStack>
            ))}
          </HStack>
          {has.length > 0 && <Text>✓ {has.join(", ")}</Text>}
          {lacks.length > 0 && <Text color="secondary">✕ Not offered: {lacks.join(", ")}</Text>}
          {unknown.length > 0 && <Text color="secondary">Ask the agent: {unknown.join(", ")}</Text>}
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <Text type="large" weight="bold" hasTabularNumbers>{formatPrice(p)}</Text>
            <HStack gap={2}>
              <Button label="Contact seller" href={`${href}#enquire`} as={Link} />
              <Button label="Read more" variant="primary" href={href} as={Link} />
            </HStack>
          </HStack>
        </VStack>
      </HStack>
    </Card>
  );
}
