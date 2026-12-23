"use client";

import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";

// One gutter and one width, so every edge on the page lines up.
export default function Column({ id, variant, paddingBlock = 10, dividers, children }: {
  id?: string;
  variant?: "section" | "muted";
  paddingBlock?: 3 | 8 | 10;
  dividers?: ("top" | "bottom")[];
  children: React.ReactNode;
}) {
  return (
    <Section id={id} variant={variant} padding={4} paddingBlock={paddingBlock} dividers={dividers}>
      <VStack hAlign="center">
        <VStack gap={6} width="100%" maxWidth={1200}>{children}</VStack>
      </VStack>
    </Section>
  );
}
