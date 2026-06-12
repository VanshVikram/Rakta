"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createTransfer, getHospitals, getTransfers, updateTransferStatus } from "@/lib/api";
import { WhatsAppShareButton } from "@/components/dashboard/WhatsAppShareButton";

export default function TransfersPage() {
  const queryClient = useQueryClient();
  const [fromHospitalId, setFromHospitalId] = useState<string>("");
  const [toHospitalId, setToHospitalId] = useState<string>("");
  const [bloodGroup, setBloodGroup] = useState<string>("O+");
  const [units, setUnits] = useState<number>(1);
  const [priority, setPriority] = useState<"Normal" | "Emergency">("Normal");
  const [notes, setNotes] = useState<string>("");

  const { data: hospitals = [] } = useQuery({ queryKey: ["hospitals", "all"], queryFn: () => getHospitals() });
  const defaultHospital = hospitals.find((h) => h.hospital_code === "cdsimer") ?? hospitals[0];
  const activeHospitalId = Number(fromHospitalId || defaultHospital?.id || 0);

  const { data: transfers = [] } = useQuery({
    queryKey: ["transfers", activeHospitalId],
    queryFn: () => getTransfers(activeHospitalId),
    enabled: Boolean(activeHospitalId),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createTransfer({
        from_hospital_id: Number(fromHospitalId || defaultHospital?.id),
        to_hospital_id: Number(toHospitalId),
        blood_group: bloodGroup,
        units,
        priority,
        notes,
        created_by_user_id: "demo_admin",
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["transfers", activeHospitalId] });
      setToHospitalId("");
      setUnits(1);
      setPriority("Normal");
      setNotes("");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ transferId, status }: { transferId: number; status: string }) =>
      updateTransferStatus(transferId, {
        status: status as any,
        updated_by_user_id: "demo_admin",
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["transfers", activeHospitalId] });
    },
  });

  const canCreate = useMemo(
    () => Number(fromHospitalId || defaultHospital?.id) > 0 && Number(toHospitalId) > 0 && units > 0,
    [defaultHospital?.id, fromHospitalId, toHospitalId, units]
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">Transfers</h1>
        <p className="text-sm text-slate-600">Track and create transfer requests (Requested → Accepted → Dispatched → Received → Closed).</p>
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle>Create Transfer</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 items-end">
          <Select onValueChange={(v) => setFromHospitalId(String(v ?? ""))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={defaultHospital?.name ?? "From hospital"} />
            </SelectTrigger>
            <SelectContent>
              {hospitals.map((h) => (
                <SelectItem key={h.id} value={String(h.id)}>
                  {h.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select onValueChange={(v) => setToHospitalId(String(v ?? ""))}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="To hospital" />
            </SelectTrigger>
            <SelectContent>
              {hospitals
                .filter((h) => String(h.id) !== String(fromHospitalId || defaultHospital?.id))
                .map((h) => (
                  <SelectItem key={h.id} value={String(h.id)}>
                    {h.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Select onValueChange={(v) => setBloodGroup(String(v ?? "O+"))}>
            <SelectTrigger className="w-full">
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
          <Input type="number" min={1} value={units} onChange={(e) => setUnits(Number(e.target.value || 1))} placeholder="Units" />
          
          <Select onValueChange={(v) => setPriority(v as any)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder={priority} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Normal">Normal</SelectItem>
              <SelectItem value="Emergency">Emergency</SelectItem>
            </SelectContent>
          </Select>

          <Input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional Notes..." />
          
          <Button
            disabled={!canCreate || createMutation.isPending}
            onClick={() => createMutation.mutate()}
            className="rounded-full bg-[#0B3A8D] hover:bg-[#0B3A8D]/90"
          >
            {createMutation.isPending ? "Creating..." : "Create Request"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle>Transfer History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {transfers.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm">
                  <span className="font-medium">#{t.id}</span> • {t.blood_group} • {t.units} units
                  {t.priority === "Emergency" && (
                    <span className="ml-2 inline-flex items-center text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                      🚨 Emergency
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    t.status === 'requested' ? 'bg-amber-100 text-amber-800' :
                    t.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                    t.status === 'dispatched' ? 'bg-purple-100 text-purple-800' :
                    t.status === 'received' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {t.status}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={t.status || 'requested'}
                  onValueChange={(value) => value && updateStatusMutation.mutate({ transferId: t.id, status: value })}
                  disabled={updateStatusMutation.isPending}
                >
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="requested">Requested</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="dispatched">Dispatched</SelectItem>
                    <SelectItem value="received">Received</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
                {t.updated_at && (
                  <span className="text-xs text-slate-500">
                    Updated {new Date(t.updated_at).toLocaleDateString()}
                  </span>
                )}
              </div>
              
              {t.notes && <p className="mt-3 text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 italic">"{t.notes}"</p>}
              
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium tracking-tight">
                   <div className={`w-2 h-2 rounded-full ${t.status !== 'closed' ? 'bg-[#0B3A8D]' : 'bg-slate-300'}`} />
                   Requested <span className="text-slate-300">&rarr;</span> Accepted <span className="text-slate-300">&rarr;</span> Dispatched <span className="text-slate-300">&rarr;</span> Received <span className="text-slate-300">&rarr;</span> Closed
                </div>
                
                {t.status === "requested" && (
                  <WhatsAppShareButton
                    hospitalName={defaultHospital?.name || "Rakta Request"} 
                    bloodGroup={t.blood_group}
                    units={t.units}
                    priority={t.priority}
                  />
                )}
              </div>
            </div>
          ))}
          {transfers.length === 0 && <p className="text-sm text-slate-500">No transfer requests yet.</p>}
        </CardContent>
      </Card>
    </div>
  );
}
