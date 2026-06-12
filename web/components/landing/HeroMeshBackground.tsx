"use client";

import { MeshGradient } from "@paper-design/shaders-react";

/**
 * Subtle animated mesh-gradient background for the landing page hero.
 * Stays white/light — not dark. Uses very low-contrast soft blues and whites
 * so it adds life to the hero without overwhelming the content.
 */
export function HeroMeshBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden -z-10">
      <MeshGradient
        className="w-full h-full"
        colors={[
          "#EBF0FB", // pale navy blue
          "#FFFFFF", // pure white
          "#F5F7FF", // very light lavender-white
          "#E8EEF8", // faint slate-blue
        ]}
        speed={0.4}
        style={{ position: "absolute", inset: 0 }}
      />
      {/* Soft vignette overlay so text stays readable against the gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/60" />
    </div>
  );
}
