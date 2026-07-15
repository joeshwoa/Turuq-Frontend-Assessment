import { HeroSection } from "@/components/home/hero-section";
import { ProfileCard } from "@/components/home/profile-card";
import { TiltCard } from "@/components/motion/tilt-card";
import { Reveal } from "@/components/motion/reveal";
import { profileFields } from "@/lib/profile-data";

/**
 * Home route ("/"). A Server Component by default — it renders no
 * client-only state itself, it just composes the interactive pieces
 * (HeroSection, TiltCard, Reveal) that opt into 'use client' individually.
 * This keeps the HTML for the 5 cards fully server-rendered and readable
 * even with JavaScript disabled.
 */
export default function HomePage() {
  return (
    <div className="pb-16">
      <HeroSection />

      <section className="px-6 md:px-10" aria-labelledby="profile-heading">
        <h2 id="profile-heading" className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          About the candidate
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {profileFields.map((field, index) => (
            <Reveal key={field.key} delay={index * 0.05}>
              <TiltCard className="h-full">
                <ProfileCard field={field} />
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
