"use client";

import { motion } from "framer-motion";
import { AnimatedHero } from "@/components/ui/animated-hero";
import { Activity, Droplets, MapPin } from "lucide-react";
import { SmokeBackground } from "@/components/ui/spooky-smoke-animation";

function HeroVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B3A8D]/8 via-transparent to-[#B1121A]/8 rounded-3xl" />

      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10 flex flex-col items-center gap-4"
      >
        <div className="relative">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#0B3A8D] to-[#0B3A8D]/70 flex items-center justify-center shadow-2xl shadow-[#0B3A8D]/30">
            <Droplets size={52} className="text-white" />
          </div>
          <motion.div
            animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-2 border-[#0B3A8D]/40"
          />
          <motion.div
            animate={{ scale: [1, 2.2], opacity: [0.3, 0] }}
            transition={{ duration: 2, delay: 0.5, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-2 border-[#0B3A8D]/20"
          />
        </div>

        {[
          { label: "CDSIMER", x: -80, y: -60, delay: 0, color: "#0B3A8D" },
          { label: "Aster CMI", x: 90, y: -50, delay: 0.3, color: "#16A34A" },
          { label: "Manipal", x: -70, y: 70, delay: 0.6, color: "#B1121A" },
          { label: "Apollo", x: 85, y: 65, delay: 0.9, color: "#0B3A8D" },
        ].map((node) => (
          <motion.div
            key={node.label}
            initial={{ opacity: 0, scale: 0.8, x: 0, y: 0 }}
            animate={{ opacity: 1, scale: 1, x: node.x, y: node.y }}
            transition={{ delay: node.delay + 0.5, duration: 0.7, type: "spring" }}
            className="absolute flex items-center gap-1.5 bg-white/90 backdrop-blur px-2.5 py-1.5 rounded-full shadow-md border border-white/50 text-xs font-semibold"
            style={{ color: node.color }}
          >
            <MapPin size={10} style={{ color: node.color }} />
            {node.label}
          </motion.div>
        ))}
      </motion.div>

      {/* Stats chips */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.2 }}
        className="absolute top-6 right-6 bg-white rounded-2xl shadow-lg border border-[#E5E7EB] p-3 min-w-[120px]"
      >
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <Activity size={12} className="text-[#16A34A]" /> Live districts
        </div>
        <div className="text-2xl font-bold font-heading text-slate-900">2</div>
        <div className="text-xs text-slate-400">Bengaluru + Mangaluru</div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-6 left-6 bg-white rounded-2xl shadow-lg border border-[#E5E7EB] p-3 min-w-[120px]"
      >
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
          <Droplets size={12} className="text-[#0B3A8D]" /> Blood groups
        </div>
        <div className="text-2xl font-bold font-heading text-slate-900">8</div>
        <div className="text-xs text-slate-400">Whole blood tracking</div>
      </motion.div>
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden bg-transparent">
      {/* Deep gradient overlay removed since the background is now global */}
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 w-full grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <AnimatedHero />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative h-[480px] md:h-[560px] rounded-3xl border border-[#E5E7EB] bg-white/50 backdrop-blur overflow-hidden shadow-xl"
        >
          <HeroVisual />
        </motion.div>
      </div>
    </section>
  );
}
