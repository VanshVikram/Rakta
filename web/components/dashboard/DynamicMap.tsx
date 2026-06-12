import { Hospital, Recommendation } from "@/lib/api";
import dynamic from "next/dynamic";

import { ComponentType } from "react";

type DynamicMapProps = {
  requester: Hospital | undefined;
  recommendations: Recommendation[];
  hospitals: Hospital[];
};

const MapComponent = dynamic<DynamicMapProps>(() => import("./MapComponent") as Promise<{ default: ComponentType<DynamicMapProps> }>, {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 md:h-80 bg-slate-50 flex items-center justify-center rounded-xl border border-slate-200">
      <div className="flex flex-col items-center gap-2 text-slate-500">
        <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-medium">Loading Map...</span>
      </div>
    </div>
  ),
});



export function DynamicMap(props: DynamicMapProps) {
  return <MapComponent {...props} />;
}
