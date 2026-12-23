"use client";

import Image from "next/image";
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";

// A doorway: an arched window onto a home that opens to the full screen as you scroll.
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const open = useTransform(scrollYProgress, [0, 0.7], [1, 0], { clamp: true });
  const top = useTransform(open, (v) => v * (wide ? 14 : 63));
  const right = useTransform(open, (v) => v * (wide ? 7 : 8));
  const left = useTransform(open, (v) => v * (wide ? 55 : 8));
  const radius = useTransform(open, (v) => v * 600);
  const clipPath = useMotionTemplate`inset(${top}% ${right}% 0% ${left}% round ${radius}px ${radius}px 0px 0px)`;
  // Keeps the house centred in the doorway while the frame is narrow.
  const x = useTransform(open, (v) => (wide ? `${v * 24}%` : "0%"));
  const y = useTransform(open, (v) => (wide ? "0%" : `${v * 22}%`));
  const scale = useTransform(open, [1, 0], [1.08, 1]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);
  const endOpacity = useTransform(scrollYProgress, [0.55, 0.75], [0, 1]);
  const endEvents = useTransform(scrollYProgress, (v) => (v > 0.6 ? "auto" : "none"));

  return (
    <section ref={ref} className={reduce ? "h-[100svh]" : "h-[230svh]"}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div
          style={reduce ? { opacity: 1 } : { opacity: titleOpacity, y: titleY }}
          className="wrap relative pt-28 lg:flex lg:h-full lg:items-center lg:pt-16"
        >
          <div className="lg:w-[50%]">
            <h1 className="text-5xl leading-[1.04] sm:text-6xl lg:text-[min(5.2vw,11vh,5.5rem)]">
              {["Find the door", "you’ll call yours"].map((line, i) => (
                <span key={line} className="block overflow-hidden pb-1">
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.2, 0.8, 0.2, 1] }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
            <p className="mt-5 max-w-md text-lg text-ink/70">
              Homes to buy, rent and lease. See the space, the price and the nearest station, then talk to the agent.
            </p>
            <a href="#homes" className="btn mt-7">Browse homes</a>
          </div>
        </motion.div>

        <motion.div
          style={reduce ? { clipPath: wide ? "inset(14% 7% 0% 55% round 600px 600px 0 0)" : "inset(66% 8% 0% 8% round 600px 600px 0 0)" } : { clipPath }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.div style={reduce ? undefined : { x, y, scale }} className="absolute inset-0">
            <Image src="/images/h2.jpg" alt="A lit house behind a lawn at dusk" fill priority sizes="100vw" className="object-cover" />
          </motion.div>
          {!reduce && <motion.div style={{ opacity: endOpacity }} className="absolute inset-0 bg-ink/45" />}
        </motion.div>

        {!reduce && (
          <motion.div
            style={{ opacity: endOpacity, pointerEvents: endEvents }}
            className="wrap absolute inset-x-0 bottom-16 text-plaster"
          >
            <h2 className="max-w-2xl text-4xl sm:text-6xl">Evenings look better from the inside.</h2>
            <a href="#homes" className="mt-6 inline-flex rounded-full bg-plaster px-7 py-3 font-medium text-ink hover:bg-white">
              See what’s listed
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}
