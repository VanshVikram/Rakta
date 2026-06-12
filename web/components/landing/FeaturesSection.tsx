"use client";

import { motion } from "framer-motion";
import { FeaturesSectionWithHoverEffects } from "@/components/ui/feature-section-with-hover-effects";

export function FeaturesSection() {
  return (
    <section id="platform" className="section-pad bg-transparent">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-4"
        >
          <span className="text-xs font-bold tracking-widest text-[#B1121A] uppercase mb-3 block">
            Platform
          </span>
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-slate-900 mb-4 leading-tight">
            Built for daily ops.
            <br />
            <span className="gradient-text">Ready for emergencies.</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Eight modules that work together to shift ops from reactive to proactive — without a
            steep learning curve.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <FeaturesSectionWithHoverEffects />
        </motion.div>
      </div>
    </section>
  );
}
