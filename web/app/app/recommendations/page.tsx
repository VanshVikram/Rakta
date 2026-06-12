"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ExternalLink, Gauge, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FreshnessBadge } from "@/components/ui/freshness-badge";
import { VerifiedBadge } from "@/components/ui/verified-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getHospitals, getRecommendations } from "@/lib/api";
import { DynamicMap } from "@/components/dashboard/DynamicMap";


export default function RecommendationsPage() {
  const [requesterId, setRequesterId] = useState<string>("");
  const [bloodGroup, setBloodGroup] = useState<string>("O+");
  const [units, setUnits] = useState<number>(1);
  const [emergency, setEmergency] = useState<boolean>(false);
  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals", "all"],
    queryFn: () => getHospitals(),
  });

  const recMutation = useMutation({
    mutationFn: () => getRecommendations(Number(requesterId), bloodGroup, units, emergency),
  });

  const canRun = Boolean(requesterId && bloodGroup && units > 0);
  const requester = useMemo(() => hospitals.find((h) => String(h.id) === requesterId), [requesterId, hospitals]);
  const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

  const hasStaleDonors = recMutation.isSuccess && recMutation.data.some((r) => {
    const hours = (Date.now() - new Date(r.snapshot_date).getTime()) / (1000 * 60 * 60);
    return hours >= 72;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">Recommendations (ETA)</h1>
        <p className="text-sm text-slate-600">
          Same-district recommendation flow starts from ETA ranking. Cross-district fallback is emergency/no-match only.
        </p>
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle>Find Donor Hospitals</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-5">
          <Select onValueChange={(value) => setRequesterId(String(value ?? ""))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Requester hospital" />
            </SelectTrigger>
            <SelectContent>
              {hospitals.map((h) => (
                <SelectItem key={h.id} value={String(h.id)}>
                  {h.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select onValueChange={(value) => setBloodGroup(String(value ?? "O+"))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Blood group" />
            </SelectTrigger>
            <SelectContent>
              {bloodGroups.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="number"
            min={1}
            value={units}
            onChange={(e) => setUnits(Number(e.target.value || 1))}
            placeholder="Units needed"
          />

          <Button
            type="button"
            variant={emergency ? "destructive" : "outline"}
            onClick={() => setEmergency((v) => !v)}
            className="rounded-full"
          >
            Emergency: {emergency ? "ON" : "OFF"}
          </Button>

          <Button
            disabled={!canRun || recMutation.isPending}
            onClick={() => recMutation.mutate()}
            className="rounded-full bg-[#0B3A8D] hover:bg-[#0B3A8D]/90"
          >
            <Gauge className="mr-2 h-4 w-4" />
            {recMutation.isPending ? "Calculating..." : "Get Recommendations"}
          </Button>
        </CardContent>
      </Card>

      {recMutation.isSuccess && (
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <CardTitle>Top Donor Candidates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-700">
            <p className="mb-4">
              Requester: <strong>{requester?.name ?? "-"}</strong>
            </p>
            <DynamicMap requester={requester} recommendations={recMutation.data} hospitals={hospitals} />
            {hasStaleDonors && (
              <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-red-800 border border-red-200">
                <AlertTriangle className="h-5 w-5" />
                <p className="text-sm">Warning: Some recommended donors have stale inventory data (&gt;72h). Please verify by phone.</p>
              </div>
            )}
            {recMutation.data.length === 0 && <p>No matching donor candidates found.</p>}
            {recMutation.data.map((r) => (
              <div key={r.hospital_id} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-center justify-between mb-1">
                  <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                    {r.hospital_name} {r.verified && <VerifiedBadge />}
                  </div>
                  <FreshnessBadge date={r.snapshot_date} />
                </div>
                <p>
                  Units: {r.available_units} • ETA: {Math.round(r.duration_seconds / 60)} mins •{" "}
                  {(r.distance_meters / 1000).toFixed(1)} km
                </p>
                <p className="text-xs text-slate-500">
                  {r.same_district ? "Same district" : `Cross district (${r.fallback_reason ?? "fallback"})`}
                </p>
                {r.maps_deep_link && (
                  <a
                    href={r.maps_deep_link}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[#0B3A8D] hover:underline"
                  >
                    Open in Google Maps <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
