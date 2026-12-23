"use client";

import { Button } from "@astryxdesign/core/Button";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading, Text } from "@astryxdesign/core/Text";
import type { Property } from "@/lib/properties";
import { useListings } from "@/lib/useListings";
import Column from "./Column";
import Doorway from "./Doorway";
import Enquiry from "./Enquiry";
import Listings from "./Listings";
import PriceTable from "./PriceTable";
import Steps from "./Steps";
import SiteHeader from "./SiteHeader";

function Band({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) {
  return (
    <Column id={id} dividers={["top"]}>
      <VStack gap={2}>
        <Heading level={2} textWrap="balance">{title}</Heading>
        <Text color="secondary">{intro}</Text>
      </VStack>
      {children}
    </Column>
  );
}

export default function Landing({ initial }: { initial: { items: Property[]; hasMore: boolean } | null }) {
  const listings = useListings(initial);

  return (
    <VStack as="main">
      <SiteHeader />
      <Column>
        <Grid columns={{ minWidth: 280, max: 2 }} gap={8} align="center">
          <VStack gap={4} hAlign="start">
            <Heading level={1} type="display-1" textWrap="balance">Find the door you’ll call yours</Heading>
            <Text type="large" weight="normal" textWrap="pretty">
              Homes to buy, rent and lease, with the price and size of each up front.
            </Text>
            <HStack gap={2} wrap="wrap">
              <Button label="Browse homes" variant="primary" size="lg" href="#homes" />
              <Button label="Send enquiry" size="lg" href="#enquire" />
            </HStack>
          </VStack>
          <Doorway />
        </Grid>
      </Column>

      <Band id="homes" title="Homes open for enquiry" intro="Filter by type, area, size and budget.">
        <Listings listings={listings} />
      </Band>

      <Band id="prices" title="Compare prices" intro="The homes listed above, side by side.">
        <PriceTable homes={listings.items} />
      </Band>

      <Band id="steps" title="From this page to your front door" intro="Four steps, from shortlist to visit.">
        <VStack maxWidth={720}>
          <Steps />
        </VStack>
      </Band>

      <Band id="enquire" title="Tell us what you’re after" intro="Nothing listed fits yet? Describe the home you want.">
        <VStack maxWidth={720}>
          <Enquiry />
        </VStack>
      </Band>

      <Column variant="muted" paddingBlock={8}>
        <VStack gap={2} hAlign="start">
          <Heading level={2}>The Propertist</Heading>
          <Text color="secondary">Homes to buy, rent and lease, listed by the agents who show them.</Text>
          <HStack gap={1} wrap="wrap">
            <Button label="Homes" variant="ghost" href="#homes" />
            <Button label="Prices" variant="ghost" href="#prices" />
            <Button label="Send enquiry" variant="ghost" href="#enquire" />
          </HStack>
        </VStack>
      </Column>
    </VStack>
  );
}
