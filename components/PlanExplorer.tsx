"use client";

import { motion } from "motion/react";
import { useState } from "react";

// Illustrative layouts: [x, y, width, height, room name]
type Room = [number, number, number, number, string];
const plans: Record<string, Room[]> = {
  "1": [[20, 20, 260, 190, "Living and dining"], [280, 20, 200, 190, "Bedroom"], [20, 210, 160, 130, "Kitchen"], [180, 210, 100, 130, "Bath"], [280, 210, 200, 130, "Balcony"]],
  "2": [[20, 20, 280, 180, "Living and dining"], [300, 20, 180, 160, "Bedroom 1"], [300, 180, 180, 160, "Bedroom 2"], [20, 200, 140, 140, "Kitchen"], [160, 200, 80, 140, "Bath"], [240, 200, 60, 140, "Entry"]],
  "3": [[20, 20, 220, 180, "Living and dining"], [240, 20, 120, 150, "Bedroom 1"], [360, 20, 120, 150, "Bedroom 2"], [300, 170, 180, 170, "Bedroom 3"], [20, 200, 130, 140, "Kitchen"], [150, 200, 70, 140, "Bath"], [220, 200, 80, 140, "Bath"]],
};

export default function PlanExplorer({ onPick }: { onPick: (bhk: string) => void }) {
  const [bhk, setBhk] = useState("2");

  return (
    <section id="plans" className="scroll-mt-16 bg-kota py-24 text-plaster">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="text-4xl sm:text-6xl">How much home do you need?</h2>
          <p className="mt-5 max-w-md text-plaster/75">
            BHK counts the bedrooms, hall and kitchen. Carpet area is the floor you can actually lay a carpet on. Pick a size to see a typical layout.
          </p>
          <div className="mt-8 flex gap-3" role="group" aria-label="Home size">
            {Object.keys(plans).map((k) => (
              <button
                key={k}
                onClick={() => setBhk(k)}
                aria-pressed={bhk === k}
                className={`rounded-full border px-5 py-2 font-medium ${bhk === k ? "border-brass bg-brass text-ink" : "border-plaster/40 hover:border-plaster"}`}
              >
                {k} BHK
              </button>
            ))}
          </div>
          <button onClick={() => onPick(bhk)} className="mt-8 font-semibold underline underline-offset-4 hover:text-brass">
            Show {bhk} BHK homes
          </button>
        </div>

        <svg viewBox="0 0 500 360" className="w-full" role="img" aria-label={`Typical ${bhk} BHK floor plan`}>
          {plans[bhk].map(([x, y, w, h, name], i) => (
            <g key={`${bhk}-${i}`}>
              <motion.rect
                x={x} y={y} width={w} height={h}
                fill="#A9C0C4" stroke="#EEF1EF" strokeWidth="3"
                initial={{ pathLength: 0, fillOpacity: 0 }}
                whileInView={{ pathLength: 1, fillOpacity: 0.09 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.9, delay: i * 0.12, ease: "easeInOut" }}
              />
              <motion.text
                x={x + w / 2} y={y + h / 2} textAnchor="middle" dominantBaseline="middle"
                fill="#EEF1EF" fontSize={w < 100 ? 12 : 15}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6 + i * 0.12 }}
              >
                {name}
              </motion.text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
