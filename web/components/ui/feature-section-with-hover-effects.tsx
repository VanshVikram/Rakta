"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  IconAdjustmentsBolt,
  IconCloudUpload,
  IconEaseInOut,
  IconHeart,
  IconHelp,
  IconRouteAltLeft,
  IconChartBar,
  IconShieldCheck,
} from "@tabler/icons-react";

const features = [
  {
    title: "District Forecasting (7 days)",
    description: "Predict demand before shortages. Plan stock early with ML-powered district insights.",
    icon: <IconChartBar size={24} />,
  },
  {
    title: "Simple Inventory Updates",
    description: "CSV upload + manual fallback. Built for daily hospital operations, zero friction.",
    icon: <IconCloudUpload size={24} />,
  },
  {
    title: "Smart Recommendations",
    description: "Find the best donor hospital with real driving ETA from Google Maps.",
    icon: <IconRouteAltLeft size={24} />,
  },
  {
    title: "72h Alerts & Risk Scoring",
    description: "Shortage risk signals fire 72 hours ahead so you can act before the crisis.",
    icon: <IconAdjustmentsBolt size={24} />,
  },
  {
    title: "Audit-Friendly Workflows",
    description: "Every inventory edit and transfer status change is logged with timestamps.",
    icon: <IconShieldCheck size={24} />,
  },
  {
    title: "Emergency Mode",
    description: "Cross-district fallback activates automatically when local options are exhausted.",
    icon: <IconHelp size={24} />,
  },
  {
    title: "Built for India",
    description: "ABDM-aligned identifiers, privacy-by-design, scalable district by district.",
    icon: <IconHeart size={24} />,
  },
  {
    title: "Pilot-First Approach",
    description: "Start in Bengaluru + Mangaluru; prove impact; expand district by district.",
    icon: <IconEaseInOut size={24} />,
  },
];

export function FeaturesSectionWithHoverEffects() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 relative z-10 py-10 max-w-7xl mx-auto">
      {features.map((feature, index) => (
        <Feature key={feature.title} {...feature} index={index} />
      ))}
    </div>
  );
}

const Feature = ({
  title,
  description,
  icon,
  index,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  index: number;
}) => {
  return (
    <div
      className={cn(
        "flex flex-col lg:border-r py-10 relative group/feature border-[#E5E7EB]",
        (index === 0 || index === 4) && "lg:border-l",
        index < 4 && "lg:border-b"
      )}
    >
      {index < 4 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-t from-[#F7F8FA] to-transparent pointer-events-none" />
      )}
      {index >= 4 && (
        <div className="opacity-0 group-hover/feature:opacity-100 transition duration-200 absolute inset-0 h-full w-full bg-gradient-to-b from-[#F7F8FA] to-transparent pointer-events-none" />
      )}
      <div className="mb-4 relative z-10 px-10 text-slate-500 group-hover/feature:text-[#0B3A8D] transition-colors duration-200">
        {icon}
      </div>
      <div className="text-lg font-bold mb-2 relative z-10 px-10">
        <div className="absolute left-0 inset-y-0 h-6 group-hover/feature:h-8 w-1 rounded-tr-full rounded-br-full bg-slate-200 group-hover/feature:bg-[#B1121A] transition-all duration-200 origin-center" />
        <span className="group-hover/feature:translate-x-2 transition duration-200 inline-block text-slate-900 font-heading">
          {title}
        </span>
      </div>
      <p className="text-sm text-slate-600 max-w-xs relative z-10 px-10 leading-relaxed">
        {description}
      </p>
    </div>
  );
};
