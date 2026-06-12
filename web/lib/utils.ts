import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format duration_seconds to "X min" */
export function formatETA(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}

/** Format distance_meters to "X.X km" */
export function formatDistance(meters: number): string {
  return `${(meters / 1000).toFixed(1)} km`;
}

/** Map blood group code to display label */
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

/** Severity → chip class */
export function severityClass(severity: "low" | "medium" | "high" | "critical"): string {
  return {
    low: "chip-safe",
    medium: "chip-watch",
    high: "chip-risk",
    critical: "chip-risk",
  }[severity];
}

/** Google Maps deep link for driving route */
export function mapsRouteLink(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${originLat},${originLng}&destination=${destLat},${destLng}&travelmode=driving`;
}
