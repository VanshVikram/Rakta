"use client";

import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { motion } from "framer-motion";
import { BarChart3, Bell, Navigation, RefreshCw } from "lucide-react";

function DashboardMockup() {
  const bloodGroups = ["O+", "A+", "B+", "AB+", "O-", "A-", "B-", "AB-"];
  const units = [142, 89, 63, 28, 45, 12, 31, 8];
  const maxUnits = Math.max(...units);

  return (
    <div className="h-full w-full bg-white rounded-2xl overflow-hidden flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] bg-[#F7F8FA]">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#B1121A]" />
          <span className="text-xs font-semibold text-slate-700 font-heading">District Overview — Bengaluru</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <RefreshCw size={10} /> Updated 2 min ago
        </div>
      </div>

      <div className="flex-1 grid grid-cols-3 gap-0">
        {/* Left: KPIs */}
        <div className="col-span-1 border-r border-[#E5E7EB] p-3 flex flex-col gap-2">
          {[
            { label: "Units Available", value: "418", color: "#16A34A" },
            { label: "72h Risk Score", value: "Medium", color: "#F59E0B" },
            { label: "Hospitals Updated", value: "5/6", color: "#0B3A8D" },
          ].map((kpi) => (
            <div key={kpi.label} className="card-premium p-2.5 flex-1 flex flex-col justify-between">
              <div className="text-xs text-slate-500">{kpi.label}</div>
              <div className="text-lg font-bold font-heading" style={{ color: kpi.color }}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* Right: Mini chart */}
        <div className="col-span-2 p-3">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={13} className="text-slate-400" />
            <span className="text-xs font-semibold text-slate-600">Blood Group Inventory</span>
          </div>
          <div className="flex items-end gap-1.5 h-28">
            {bloodGroups.map((group, i) => (
              <div key={group} className="flex flex-col items-center justify-end flex-1 gap-1 h-full">
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07, duration: 0.5, ease: "easeOut" }}
                  style={{
                    height: `${(units[i] / maxUnits) * 85}%`,
                    background: units[i] < 20 ? "#B1121A" : units[i] < 50 ? "#F59E0B" : "#0B3A8D",
                    transformOrigin: "bottom",
                  }}
                  className="w-full rounded-t-sm"
                />
                <span className="text-[10px] font-medium text-slate-400">{group}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alert strip */}
      <div className="border-t border-[#E5E7EB] px-3 py-2 flex items-center gap-2 bg-amber-50">
        <Bell size={11} className="text-amber-600 shrink-0" />
        <span className="text-[10px] text-amber-800 font-medium">
          72h risk: AB- below threshold in Bengaluru district · 
          <span className="underline cursor-pointer ml-1">View Recommendations →</span>
        </span>
      </div>

      {/* Bottom: Recommendations strip */}
      <div className="px-3 py-2 flex items-center gap-2 border-t border-[#E5E7EB] bg-[#F7F8FA]">
        <Navigation size={11} className="text-[#16A34A] shrink-0" />
        <span className="text-[10px] text-slate-600">
          Nearest donor: <strong>Aster CMI</strong> — 14 units AB- · <strong>12 min</strong> driving ETA
        </span>
      </div>
    </div>
  );
}

export function DashboardPreviewSection() {
  return (
    <section className="bg-transparent">
      <ContainerScroll
        titleComponent={
          <div className="text-center">
            <span className="text-xs font-bold tracking-widest text-[#B1121A] uppercase mb-3 block">
              See it in action
            </span>
            <h2 className="text-4xl md:text-5xl font-heading font-bold text-slate-900 mb-4 leading-tight">
              A dashboard that actually
              <br />
              <span className="gradient-text">shows you what to do.</span>
            </h2>
            <p className="text-lg text-slate-600 max-w-xl mx-auto">
              Forecast risk, update inventory, and initiate transfers with clear ETAs — without
              messy calls and spreadsheets.
            </p>
          </div>
        }
      >
        <DashboardMockup />
      </ContainerScroll>
    </section>
  );
}
