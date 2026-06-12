"use client";

import { motion } from "framer-motion";
import DisplayCards from "@/components/ui/display-cards";

export function DisplayCardsSection() {
  return (
    <section className="section-pad bg-transparent overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="text-xs font-bold tracking-widest text-[#B1121A] uppercase mb-3 block">
              What you get
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-slate-900 mb-5 leading-tight">
              See shortage risk
              <br />
              <span className="gradient-text">before it hits.</span>
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed max-w-sm">
              Three core intelligence layers — risk forecasting, demand prediction, and routing — 
              combined into one ops-ready platform.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
            className="flex justify-center py-10"
          >
            <DisplayCards />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
