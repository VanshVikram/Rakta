"use client";

import { BrandLogo } from "@/components/ui/brand-logo";
import { Droplets, Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <BrandLogo size="md" className="mb-4 bg-white/10 border-white/10" />
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              District‑level blood supply intelligence for hospital admins. Reducing preventable
              deaths by shifting operations from reactive to proactive.
            </p>
            <div className="flex items-center gap-2 mt-4">
              <span className="flex items-center gap-1.5 text-xs text-[#16A34A] font-medium">
                <Droplets size={12} /> Whole blood only (MVP)
              </span>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              {["About", "Platform", "Pilot Program", "Contact"].map((item) => (
                <li key={item}>
                  <a href={`#${item.toLowerCase()}`} className="hover:text-slate-200 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-200 mb-3">Dashboard</h4>
            <ul className="space-y-2 text-sm">
              {["Overview", "Inventory", "Forecasts", "Alerts", "Recommendations"].map((item) => (
                <li key={item}>
                  <a href={`/app/${item.toLowerCase()}`} className="hover:text-slate-200 transition-colors">
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <p>
            &copy; {new Date().getFullYear()} Rakta. All rights reserved.
            <span className="ml-2 text-slate-600">Pilot v0.1 — Bengaluru + Mangaluru</span>
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-200 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Terms</a>
            <a href="#" aria-label="GitHub" className="hover:text-slate-200 transition-colors">
              <Github size={14} />
            </a>
            <a href="#" aria-label="Twitter" className="hover:text-slate-200 transition-colors">
              <Twitter size={14} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
