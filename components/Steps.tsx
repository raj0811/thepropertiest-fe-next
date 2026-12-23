"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";

const steps = [
  ["Shortlist a home", "Filter by area, size and budget, then open the ones that fit."],
  ["Send an enquiry", "Leave your name, number and when you want to move."],
  ["Hear from the agent", "The agent who listed the home gets your details."],
  ["Visit before you decide", "See the rooms, the light and the walk to the station yourself."],
];

export default function Steps() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <section className="wrap grid gap-12 py-24 lg:grid-cols-2">
      <h2 className="h-fit text-4xl sm:text-6xl lg:sticky lg:top-28">From this page to your front door</h2>
      <ol ref={ref} className="relative pl-10">
        <span className="absolute bottom-0 left-0 top-0 w-px bg-ink/15" />
        <motion.span style={{ scaleY }} className="absolute bottom-0 left-0 top-0 w-[3px] -translate-x-px origin-top bg-brass" />
        {steps.map(([title, text]) => (
          <li key={title} className="py-10 first:pt-0 last:pb-0">
            <h3 className="text-3xl">{title}</h3>
            <p className="mt-2 max-w-md text-lg text-ink/70">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
