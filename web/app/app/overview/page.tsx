"use client";

import { type ReactNode, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertTriangle, Building2, ChartLine, Droplets } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAlerts, getDistricts, getForecasts, getHospitals } from "@/lib/api";

function kpiCard(title: string, value: string | number, icon: ReactNode, hint: string) {
  return { title, value, icon, hint };
}

export default function OverviewPage() {
  const { data: districts = [] } = useQuery({
    queryKey: ["districts"],
    queryFn: getDistricts,
  });
  const primaryDistrictId = districts[0]?.id;

  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals", "all"],
    queryFn: () => getHospitals(),
  });
  const { data: forecasts = [] } = useQuery({
    queryKey: ["forecasts", primaryDistrictId],
    queryFn: () => getForecasts(primaryDistrictId!),
    enabled: Boolean(primaryDistrictId),
  });
  const { data: alerts = [] } = useQuery({
    queryKey: ["alerts", primaryDistrictId],
    queryFn: () => getAlerts(primaryDistrictId!),
    enabled: Boolean(primaryDistrictId),
  });

  const riskyAlerts = alerts.filter((a) => a.severity === "risk").length;
  const watchAlerts = alerts.filter((a) => a.severity === "watch").length;

  const kpis = useMemo(
    () => [
      kpiCard("Registered Hospitals", hospitals.length, <Building2 className="h-4 w-4 text-[#0B3A8D]" />, "Pilot registry"),
      kpiCard("Forecast Points", forecasts.length, <ChartLine className="h-4 w-4 text-[#0B3A8D]" />, "7-day district forecast"),
      kpiCard("High-Risk Alerts", riskyAlerts, <AlertTriangle className="h-4 w-4 text-[#B1121A]" />, "Needs immediate action"),
      kpiCard("Watch Alerts", watchAlerts, <Droplets className="h-4 w-4 text-amber-600" />, "Monitor in next 72h"),
    ],
    [forecasts.length, hospitals.length, riskyAlerts, watchAlerts]
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">District Overview</h1>
        <p className="text-sm text-slate-600">
          Live operational snapshot for pilot districts. Same-district coordination is default policy.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, i) => (
          <div key={kpi.title}>
            <Card className="border-slate-200 bg-white">
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <CardTitle className="text-sm text-slate-500">{kpi.title}</CardTitle>
                {kpi.icon}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{kpi.value}</div>
                <p className="text-xs text-slate-500">{kpi.hint}</p>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle>Recent Alerts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {alerts.slice(0, 6).map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
              <div>
                <p className="font-medium text-slate-900">{a.message}</p>
                <p className="text-xs text-slate-500">
                  {a.blood_group} • {new Date(a.created_at).toLocaleString()}
                </p>
              </div>
              <Badge variant={a.severity === "risk" ? "destructive" : a.severity === "watch" ? "secondary" : "outline"}>
                {a.severity}
              </Badge>
            </div>
          ))}
          {alerts.length === 0 && <p className="text-sm text-slate-500">No alerts yet. Generate ML forecasts to populate.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
