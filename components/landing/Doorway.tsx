"use client";

import { useEffect, useRef } from "react";
import HL from "@/lib/hairline-kernel";
import mount from "./doorway-figure";

// Hairline's five inks, taken from the theme.
const mix = (share: number) => `color-mix(in srgb, var(--color-accent) ${share}%, var(--color-background-body))`;
const inks = {
  "--hairline-plate": "var(--color-background-body)",
  "--hairline-hi": "var(--color-accent)",
  "--hairline-edge": mix(70),
  "--hairline-mid": mix(48),
  "--hairline-lo": mix(26),
  "--hairline-stroke": 1.2,
  width: "100%",
  margin: 0,
} as React.CSSProperties;

export default function Doorway() {
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = stage.current;
    const svg = el?.querySelector("svg");
    if (!el || !svg) return;
    HL.inject(document);
    // The figure reports its state as text; here it is not shown.
    const figure = mount({ stage: el, svg, read: document.createElement("span") }, 80);
    return figure.destroy;
  }, []);

  return (
    <figure ref={stage} data-hairline style={inks}>
      <svg viewBox="0 0 400 320" role="img" aria-label="An arched door standing ajar, which opens wider as the pointer comes near" />
    </figure>
  );
}
