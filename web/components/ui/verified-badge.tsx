import { BadgeCheck } from "lucide-react";

export function VerifiedBadge({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <div className="group relative inline-flex items-center justify-center">
      <BadgeCheck className={`text-blue-500 fill-blue-50/50 ${className}`} />
      <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 z-50">
        Verified Pilot Hospital
      </span>
    </div>
  );
}
