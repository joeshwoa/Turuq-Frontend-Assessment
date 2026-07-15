"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { HeroFallback } from "@/components/home/hero-fallback";

/**
 * `next/dynamic(..., { ssr: false })` keeps three.js entirely out of the
 * server-rendered HTML and out of the initial JS the browser must parse
 * before paint — it's fetched only once this component actually mounts on
 * the client. Flutter analogy: conceptually similar to lazy-loading a
 * heavy plugin/view only when its screen is pushed, instead of bundling it
 * into the app's initial load.
 */
const HeroScene = dynamic(() => import("@/components/home/hero-scene"), {
  ssr: false,
  loading: () => <HeroFallback />,
});

export function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [inView, setInView] = useState(true);

  // Pause the render loop entirely once the hero scrolls out of view —
  // there's no reason to keep spinning the GPU for a canvas nobody sees.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.1,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <div
      ref={sectionRef}
      className="relative grid min-h-[60vh] grid-cols-1 items-center gap-8 overflow-hidden px-6 pb-12 pt-16 md:min-h-[70vh] md:grid-cols-2 md:px-10"
    >
      <motion.div
        style={reduceMotion ? undefined : { opacity, y }}
        className="relative z-10 max-w-xl"
      >
        <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          Turuq · Frontend Technical Assessment
        </span>
        <h1 className="mt-4 text-balance text-4xl font-semibold tracking-tight md:text-5xl">
          Warehouse Moderator Console
        </h1>
        <p className="mt-4 text-pretty text-base text-muted-foreground md:text-lg">
          A calm, clear workspace for managing product records — built by
          Joshua for the Turuq frontend assessment. Everything below stays
          fast and minimal by design; this hero is the only place things get
          to be a little playful.
        </p>
      </motion.div>

      <motion.div
        style={reduceMotion ? undefined : { opacity }}
        className="relative z-0 h-72 w-full md:h-[26rem]"
      >
        {reduceMotion ? (
          <HeroFallback />
        ) : (
          <HeroScene frameloop={inView ? "always" : "never"} />
        )}
      </motion.div>
    </div>
  );
}
