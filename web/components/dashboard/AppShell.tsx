"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRightLeft,
  ChartLine,
  FlaskConical,
  LayoutDashboard,
  PackageSearch,
  ClipboardList,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/app/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/app/inventory", label: "Inventory", icon: PackageSearch },
  { href: "/app/forecasts", label: "Forecasts", icon: ChartLine },
  { href: "/app/recommendations", label: "Recommendations", icon: Activity },
  { href: "/app/transfers", label: "Transfers", icon: ArrowRightLeft },
  { href: "/app/audit", label: "Audit Logs", icon: ClipboardList },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="rounded-full bg-[#0B3A8D]/8 px-2.5 py-1 text-xs font-semibold text-[#0B3A8D]">
              Dashboard
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <FlaskConical className="h-4 w-4" />
            Pilot: Bengaluru + Mangaluru
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 md:grid-cols-[220px_1fr] md:px-8">
        <aside className="rounded-2xl border border-slate-200 bg-white p-3">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-[#0B3A8D]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="activeTab"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 260, damping: 24 }
                      }
                      className="absolute inset-0 -z-10 rounded-xl bg-[#0B3A8D]/10"
                    />
                  )}
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main>{children}</main>
      </div>
    </div>
  );
}
