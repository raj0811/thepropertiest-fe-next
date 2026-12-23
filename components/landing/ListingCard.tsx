"use client";

import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { VStack } from "@astryxdesign/core/VStack";
import { Heading, Text } from "@astryxdesign/core/Text";
import Link from "next/link";
import { formatArea, formatPrice, typeLabel, type Property } from "@/lib/properties";

export default function ListingCard({ property: p }: { property: Property }) {
  const city = p.address?.city ?? p.city;
  const image = p.images?.[0];

  return (
    <Card padding={0}>
      <VStack>
        <AspectRatio ratio={4 / 3} fit="cover">
          {image ? (
            <img src={image} alt={`${p.name}, ${p.configuration} in ${city}`} loading="lazy" />
          ) : (
            <Text color="secondary">No photos yet</Text>
          )}
        </AspectRatio>
        <VStack gap={2} padding={4} hAlign="start">
          <Heading level={3} textWrap="balance">{p.name}</Heading>
          <Text type="large" weight="semibold" hasTabularNumbers>{formatPrice(p)}</Text>
          <Text color="secondary">
            {typeLabel[p.listingType]} in {city}. {p.configuration}, {formatArea(p)}.
          </Text>
          <Button label={`View ${p.name}`} href={`/properties/${p._id}`} as={Link}>View home</Button>
        </VStack>
      </VStack>
    </Card>
  );
}
