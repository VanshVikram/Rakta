"use client";

import { motion } from "framer-motion";
import { MapPin, Building2, TrendingUp } from "lucide-react";

const districts = [
  {
    name: "Bengaluru",
    label: "Karnataka — Urban",
    hospitals: 6,
    hospitals_list: ["CDSIMER", "Aster CMI", "Manipal Hospital", "Apollo Hospital", "Fortis Hospital", "Ramaiah Memorial"],
    status: "Active Pilot",
    statusColor: "#16A34A",
    accent: "#0B3A8D",
  },
  {
    name: "Mangaluru",
    label: "Karnataka — Coastal",
    hospitals: 5,
    hospitals_list: ["KMC Hospital", "A.J. Hospital", "Yenepoya Specialty", "Indiana Hospital", "Mangala Hospital"],
    status: "Active Pilot",
    statusColor: "#16A34A",
    accent: "#B1121A",
  },
];

export function PilotSection() {
  return (
    <section id="pilot" className="section-pad bg-transparent">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-xs font-bold tracking-widest text-[#B1121A] uppercase mb-3 block">
            Pilot Geography
          </span>
          <h2 className="text-4xl md:text-5xl font-heading font-bold text-slate-900 mb-4 leading-tight">
            Start small.
            <br />
            <span className="gradient-text">Prove impact. Expand.</span>
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Two Karnataka districts. 11 hospitals. District-by-district rollout so every deployment
            is proven before the next.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {districts.map((d, i) => (
            <motion.div
              key={d.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="card-premium p-6 hover:shadow-lg transition-shadow group"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin size={16} style={{ color: d.accent }} />
                    <h3 className="font-heading font-bold text-xl text-slate-900">{d.name}</h3>
                  </div>
                  <p className="text-sm text-slate-500">{d.label}</p>
                </div>
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{ background: `${d.statusColor}14`, color: d.statusColor }}
                >
                  {d.status}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-4 text-sm text-slate-600">
                <Building2 size={14} style={{ color: d.accent }} />
                <span>{d.hospitals} hospitals enrolled</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {d.hospitals_list.map((h) => (
                  <span
                    key={h}
                    className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200"
                  >
                    {h}
                  </span>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-[#E5E7EB] flex items-center gap-2 text-xs text-slate-500">
                <TrendingUp size={12} style={{ color: d.accent }} />
                District-level 7-day forecasting active
              </div>
            </motion.div>
          ))}
        </div>

        {/* ABDM trust block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 max-w-3xl mx-auto text-center p-6 rounded-2xl bg-[#0B3A8D]/4 border border-[#0B3A8D]/10"
        >
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong className="text-[#0B3A8D]">ABDM-aligned by design.</strong> Rakta adopts
            interoperable facility/district identifiers, audit logs, and privacy-by-design
            principles. Production ABDM integration would require official onboarding and approved
            APIs.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
