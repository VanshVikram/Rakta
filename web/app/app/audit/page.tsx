"use client";

import { useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";

export default function AuditLogsPage() {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ["audit-logs"],
    queryFn: () => getAuditLogs(),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-3xl font-bold text-slate-900">Audit Logs</h1>
        <p className="text-sm text-slate-600">Immutable record of inventory overwrites and transfer status changes.</p>
      </div>

      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#0B3A8D]" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
              <p className="text-sm text-slate-500">Loading audit logs...</p>
            ) : logs.length === 0 ? (
              <p className="text-sm text-slate-500">No audit logs found.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50 text-sm">
                  <div className="w-32 shrink-0 text-slate-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">{log.action_type}</span>
                      <span className="px-2 py-0.5 rounded bg-[#0B3A8D]/10 text-[#0B3A8D] text-xs font-medium">
                        {log.entity_type} #{log.entity_id}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Actor: <span className="font-medium text-slate-900">{log.actor_user_id}</span>
                      {" • "}
                      Hospital ID: {log.hospital_id}
                    </p>
                    <div className="mt-2 text-xs font-mono bg-white p-2 rounded border border-slate-200 text-slate-600 overflow-x-auto">
                      {JSON.stringify(log.metadata, null, 2)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
