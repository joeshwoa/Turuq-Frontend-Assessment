"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * `template.tsx` re-mounts on every navigation (unlike `layout.tsx`, which
 * persists), making it the right place for a per-page enter transition.
 * Flutter analogy: similar to supplying a custom `PageTransitionsBuilder`
 * for your `Navigator` — except here it's just a fade/slide applied to
 * whatever the matched page renders.
 */
export default function Template({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <>{children}</>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
