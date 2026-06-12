"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getDistricts, getForecasts } from "@/lib/api";

export default function ForecastsPage() {
  const [bloodGroup, setBloodGroup] = useState("O+");
  const { data: districts = [] } = useQuery({ queryKey: ["districts"], queryFn: getDistricts });
  const districtId = districts[0]?.id;

  const { data: forecasts = [] } = useQuery({
    queryKey: ["forecasts", districtId],
    queryFn: () => getForecasts(districtId!),
    enabled: Boolean(districtId),
  });

  const chartData = useMemo(
    () =>
      forecasts
        .filter((f) => f.blood_group === bloodGroup)
        .map((f) => ({ date: f.forecast_date, units: f.predicted_units })),
    [bloodGroup, forecasts]
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">Forecasts</h1>
        <p className="text-sm text-slate-600">7-day district demand forecast by blood group.</p>
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Demand Trend</CardTitle>
          <Select onValueChange={(v) => setBloodGroup(String(v ?? "O+"))}>
            <SelectTrigger className="w-28">
              <SelectValue placeholder={bloodGroup} />
            </SelectTrigger>
            <SelectContent>
              {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="units" stroke="#0B3A8D" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
