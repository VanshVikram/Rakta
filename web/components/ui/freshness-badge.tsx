import { differenceInHours } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Clock } from "lucide-react";

export function getFreshnessState(isoDateString: string) {
  const diffHours = differenceInHours(new Date(), new Date(isoDateString));
  if (diffHours < 24) return { label: "Fresh", color: "bg-emerald-100 text-emerald-800 border-emerald-200", severity: "success" };
  if (diffHours < 72) return { label: "Aging", color: "bg-amber-100 text-amber-800 border-amber-200", severity: "warning" };
  return { label: "Stale", color: "bg-red-100 text-red-800 border-red-200", severity: "error" };
}

export function FreshnessBadge({ date, className = "" }: { date: string; className?: string }) {
  const state = getFreshnessState(date);
  
  return (
    <Badge variant="outline" className={`font-medium gap-1 px-2 py-0.5 rounded-full ${state.color} ${className}`}>
      <Clock className="w-3 h-3" />
      {state.label}
    </Badge>
  );
}
