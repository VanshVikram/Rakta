"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getHospitals, getLatestInventory, uploadInventoryCSV } from "@/lib/api";

const DEFAULT_HOSPITAL_CODE = "cdsimer";

export default function InventoryPage() {
  const [file, setFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState<string>("");
  const queryClient = useQueryClient();

  const { data: hospitals = [] } = useQuery({
    queryKey: ["hospitals", "all"],
    queryFn: () => getHospitals(),
  });
  const selectedHospital = hospitals.find((h) => h.hospital_code === DEFAULT_HOSPITAL_CODE) ?? hospitals[0];

  const { data: latest } = useQuery({
    queryKey: ["inventory-latest", selectedHospital?.id],
    queryFn: () => getLatestInventory(selectedHospital!.id),
    enabled: Boolean(selectedHospital?.id),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file || !selectedHospital) throw new Error("Please select a CSV file.");
      const fd = new FormData();
      fd.append("file", file);
      return uploadInventoryCSV(selectedHospital.id, fd);
    },
    onSuccess: async (res) => {
      setFeedback(`Upload successful for ${res.snapshot_date}.`);
      await queryClient.invalidateQueries({ queryKey: ["inventory-latest", selectedHospital?.id] });
      setFile(null); // Clear the file after success
    },
    onError: (err: Error) => setFeedback(err.message || "Upload failed."),
  });

  const isError = feedback.toLowerCase().includes("fail") || feedback.toLowerCase().includes("please");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">Inventory</h1>
        <p className="text-sm text-slate-600">
          CSV rule: one hospital per day, exactly 8 blood-group rows, integer units, atomic upload.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <CardTitle>CSV Upload</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input type="file" accept=".csv" key={file ? file.name : "empty"} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <Button
              onClick={() => uploadMutation.mutate()}
              disabled={!file || uploadMutation.isPending}
              className="rounded-full bg-[#0B3A8D] hover:bg-[#0B3A8D]/90"
            >
              <Upload className="mr-2 h-4 w-4" />
              {uploadMutation.isPending ? "Uploading..." : "Upload Snapshot"}
            </Button>
            {feedback && <p className={`text-sm font-medium ${isError ? "text-red-600" : "text-emerald-600"}`}>{feedback}</p>}
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardHeader>
            <CardTitle>Latest Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {latest ? (
              <>
                <p className="flex items-center gap-2 text-sm text-slate-600">
                  <CalendarDays className="h-4 w-4" />
                  Snapshot Date: {latest.snapshot_date}
                </p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {Object.entries(latest.units).map(([group, units]) => (
                    <div key={group} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                      <span className="font-semibold text-slate-900">{group}</span>: {units}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">No snapshot available yet for selected hospital.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
