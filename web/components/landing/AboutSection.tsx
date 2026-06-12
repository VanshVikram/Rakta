"use client";

import { motion } from "framer-motion";
import { AlertTriangle, Zap, RotateCcw } from "lucide-react";

const problems = [
  {
    icon: AlertTriangle,
    title: "Reactive operations",
    body: "Hospitals only act after a shortage hits — by then it's too late.",
    color: "#B1121A",
  },
  {
    icon: RotateCcw,
    title: "Expiry waste",
    body: "Units expire unused elsewhere while nearby hospitals run out of the same type.",
    color: "#F59E0B",
  },
  {
    icon: Zap,
    title: "No coordination",
    body: "Phone calls and spreadsheets can't scale across districts in an emergency.",
    color: "#0B3A8D",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="section-pad bg-transparent">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <span className="text-xs font-bold tracking-widest text-[#0B3A8D] uppercase mb-3 block">
              Why Rakta?
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-slate-900 mb-6 leading-tight">
              Hospitals don&apos;t run out
              <br />
              of blood.{" "}
              <span className="gradient-text">They run out</span>
              <br />
              of coordination.
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-8">
              The right type of blood isn&apos;t nearby when time is critical. Rakta gives you 
              inventory visibility, district forecasting, and distance-aware recommendations — 
              so action happens <strong>before</strong> the emergency becomes a crisis.
            </p>
          </motion.div>

          {/* Right: Problem cards */}
          <div className="flex flex-col gap-4">
            {problems.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15, ease: [0.2, 0.8, 0.2, 1] }}
                className="card-premium p-5 flex items-start gap-4 group hover:shadow-md transition-shadow"
              >
                <div
                  className="p-2.5 rounded-xl shrink-0"
                  style={{ background: `${p.color}12` }}
                >
                  <p.icon size={20} style={{ color: p.color }} />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-slate-900 mb-1">{p.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{p.body}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
