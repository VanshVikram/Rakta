"use client";

import { Timeline } from "@/components/ui/timeline";
import { Upload, TrendingUp, Bell, Navigation, ClipboardCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

function TimelineItem({ icon: Icon, color, title, desc }: { icon: LucideIcon; color: string; title: string; desc: string }) {
  return (
    <div className="card-premium p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className="p-2.5 rounded-xl shrink-0" style={{ background: `${color}14` }}>
        <Icon size={20} style={{ color }} />

      </div>
      <div>
        <h4 className="font-heading font-semibold text-slate-900 mb-1">{title}</h4>
        <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

const timelineData = [
  {
    title: "Update",
    content: (
      <TimelineItem
        icon={Upload}
        color="#0B3A8D"
        title="Upload Inventory"
        desc="Drag-and-drop CSV or use the manual form fallback. One upload per hospital per day — all 8 blood groups in one atomic operation."
      />
    ),
  },
  {
    title: "Forecast",
    content: (
      <TimelineItem
        icon={TrendingUp}
        color="#16A34A"
        title="Forecast Demand"
        desc="ML models run overnight and produce 7-day district-level predictions per blood group. Updated daily."
      />
    ),
  },
  {
    title: "Alert",
    content: (
      <TimelineItem
        icon={Bell}
        color="#F59E0B"
        title="72h Risk Alerts"
        desc="When forecasts show a shortage risk in the next 72 hours, your dashboard highlights it with a severity chip and action link."
      />
    ),
  },
  {
    title: "Recommend",
    content: (
      <TimelineItem
        icon={Navigation}
        color="#B1121A"
        title="Best Donor with ETA"
        desc="Rakta finds the best donor hospital in your district, ranked by driving ETA using Google Maps. Emergency mode can expand to cross-district if needed."
      />
    ),
  },
  {
    title: "Transfer",
    content: (
      <TimelineItem
        icon={ClipboardCheck}
        color="#0B3A8D"
        title="Track Transfers"
        desc="Requested → Accepted → Dispatched → Received → Closed. Every status change is logged with timestamps for audit trails."
      />
    ),
  },
];

import React from "react";
export function TimelineSection() {
  return (
    <section className="bg-transparent">
      <Timeline data={timelineData} />
    </section>
  );
}
