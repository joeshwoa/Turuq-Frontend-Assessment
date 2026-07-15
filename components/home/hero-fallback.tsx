/**
 * Static, zero-JS stand-in for the 3D scene — used when the visitor has
 * `prefers-reduced-motion` set, and briefly while the real scene's chunk is
 * loading. Pure CSS gradients, no WebGL, no motion.
 */
export function HeroFallback() {
  return (
    <div className="relative size-full overflow-hidden" aria-hidden="true">
      <div className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-[2rem] bg-gradient-to-br from-primary/30 via-primary/10 to-brand-amber/30 blur-2xl" />
      <div className="absolute left-[35%] top-[40%] size-32 rounded-3xl bg-primary/40 blur-xl" />
      <div className="absolute left-[60%] top-[55%] size-24 rounded-2xl bg-brand-amber/40 blur-xl" />
    </div>
  );
}
