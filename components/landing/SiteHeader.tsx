"use client";

import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import Link from "next/link";
import Column from "./Column";

export default function SiteHeader() {
  return (
    <Column paddingBlock={3} dividers={["bottom"]}>
      <HStack justify="between" align="center" wrap="wrap" gap={2}>
        <Button label="The Propertist" variant="ghost" size="lg" href="/" as={Link} />
        <HStack gap={1} align="center">
          <Button label="Homes" variant="ghost" href="#homes" />
          <Button label="Prices" variant="ghost" href="#prices" />
          <Button label="Send enquiry" variant="secondary" href="#enquire" />
        </HStack>
      </HStack>
    </Column>
  );
}
