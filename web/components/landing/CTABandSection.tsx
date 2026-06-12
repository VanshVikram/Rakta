"use client";

import { motion } from "framer-motion";
import { buttonVariants } from "@/components/ui/button";
import { MoveRight, PhoneCall } from "lucide-react";

export function CTABandSection() {
  return (
    <section className="section-pad bg-[#0B3A8D] relative overflow-hidden">
      {/* We are overriding the global smoke here by using a solid bg */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#0B3A8D]/90 to-[#0B3A8D]/50 pointer-events-none" />
      <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#B1121A]/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/20 text-white/80 text-xs font-semibold tracking-widest uppercase mb-6">
            Emergency Readiness
          </div>

          <h2 className="text-4xl md:text-6xl font-heading font-bold text-white mb-6 leading-tight">
            Be ready before
            <br />
            the emergency.
          </h2>

          <p className="text-lg text-white/75 max-w-xl mx-auto mb-8 leading-relaxed">
            See shortage risk early, coordinate faster, and move blood where it&apos;s needed — on time,
            every time.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href="#contact"
              className={buttonVariants({
                size: "lg",
                className:
                  "rounded-full bg-white text-[#0B3A8D] hover:bg-white/90 shadow-lg gap-2 font-semibold transition-all hover:-translate-y-0.5",
              })}
            >
              <PhoneCall className="w-4 h-4" /> Request Pilot
            </a>
            <a
              href="/app/overview"
              className={buttonVariants({
                size: "lg",
                variant: "outline",
                className:
                  "rounded-full border-white/40 text-white hover:bg-white/10 gap-2 transition-all hover:-translate-y-0.5",
              })}
            >
              View Dashboard <MoveRight className="w-4 h-4" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
