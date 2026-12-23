"use client";

import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { useState } from "react";
import type { useListings } from "@/lib/useListings";
import type { Filters } from "@/lib/properties";
import ListingCard from "./ListingCard";

const opt = (value: string, label: string) => ({ value, label });
const rentBudgets = [opt("25000", "Up to ₹25,000"), opt("50000", "Up to ₹50,000"), opt("100000", "Up to ₹1 L")];
const saleBudgets = [opt("5000000", "Up to ₹50 L"), opt("10000000", "Up to ₹1 Cr"), opt("30000000", "Up to ₹3 Cr"), opt("50000000", "Up to ₹5 Cr")];
// Selector options need a value, so "any" stands for an empty filter.
const fromAny = (v: string | null) => (!v || v === "any" ? "" : v);

export default function Listings({ listings }: { listings: ReturnType<typeof useListings> }) {
  const { filters, items, hasMore, status, update, clear, more, tryAgain } = listings;
  const [sort, setSort] = useState("newest");
  const sorted =
    sort === "newest" ? items : [...items].sort((a, b) => (sort === "low" ? 1 : -1) * (a.estimatedPrice - b.estimatedPrice));

  return (
    <VStack gap={4}>
      <HStack gap={2} wrap="wrap" align="center">
        <SegmentedControl
          label="Listing type"
          value={filters.listingType || "all"}
          onChange={(v) => update({ listingType: (v === "all" ? "" : v) as Filters["listingType"], maxPrice: "" })}
        >
          <SegmentedControlItem value="all" label="All" />
          <SegmentedControlItem value="SELL" label="Buy" />
          <SegmentedControlItem value="RENT" label="Rent" />
          <SegmentedControlItem value="LEASE" label="Lease" />
        </SegmentedControl>
        {Object.values(filters).some(Boolean) && <Button label="Clear filters" variant="ghost" onClick={clear} />}
      </HStack>

      <Grid columns={{ minWidth: 220, max: 4 }} gap={4}>
        <TextInput label="City, area or pincode" placeholder="Anywhere" value={filters.location} onChange={(location) => update({ location })} />
        <Selector
          label="Bedrooms"
          value={filters.bhk || "any"}
          onChange={(v) => update({ bhk: fromAny(v) })}
          options={[opt("any", "Any size"), ...["1", "2", "3", "4"].map((n) => opt(n, `${n} BHK`))]}
        />
        <Selector
          label="Budget"
          value={filters.maxPrice || "any"}
          onChange={(v) => update({ maxPrice: fromAny(v) })}
          options={[opt("any", "Any price"), ...(filters.listingType === "RENT" ? rentBudgets : saleBudgets)]}
        />
        <Selector
          label="Order"
          value={sort}
          onChange={(v) => setSort(v ?? "newest")}
          options={[opt("newest", "Newest first"), opt("low", "Price, low to high"), opt("high", "Price, high to low")]}
        />
      </Grid>

      <Text type="supporting" color="secondary" aria-live="polite">
        {status === "loading" ? "Looking for homes…" : `${sorted.length} ${sorted.length === 1 ? "home" : "homes"} shown`}
      </Text>
      {status === "offline" && (
        <Banner status="info" title="The listing service can’t be reached, so these are sample homes." endContent={<Button label="Try again" onClick={tryAgain} />} />
      )}
      {status === "error" && <Banner status="error" title="More homes didn’t load." endContent={<Button label="Try again" onClick={tryAgain} />} />}
      <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
        {sorted.map((p) => <ListingCard key={p._id} property={p} />)}
      </Grid>

      {status !== "loading" && sorted.length === 0 && <Text type="large">No homes match these filters. Try a wider budget or another area.</Text>}
      {hasMore && (
        <HStack justify="center"><Button label="Show more homes" isLoading={status === "loading"} onClick={more} /></HStack>
      )}
    </VStack>
  );
}
