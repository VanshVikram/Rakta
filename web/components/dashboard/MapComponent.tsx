"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Hospital, Recommendation } from "@/lib/api";

// Fix default icon issues with Webpack
const DefaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const RequesterIcon = L.icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type MapComponentProps = {
  requester: Hospital | undefined;
  recommendations: Recommendation[];
  hospitals: Hospital[];
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";

export default function MapComponent({ requester, recommendations, hospitals }: MapComponentProps) {
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeSource, setRouteSource] = useState<"ors" | "straight" | null>(null);

  const topRec = recommendations[0];
  const topRecHospital = topRec ? hospitals.find((h) => h.id === topRec.hospital_id) : undefined;

  useEffect(() => {
    if (!requester?.id || !topRecHospital?.id) return;

    async function fetchRoute() {
      setLoadingRoute(true);
      setRouteCoords([]);
      setRouteSource(null);

      try {
        const url = `${API_BASE}/maps/route?from_hospital_id=${requester!.id}&to_hospital_id=${topRecHospital!.id}`;
        const res = await fetch(url);

        if (!res.ok) {
          console.warn(`[MapComponent] Backend /maps/route returned ${res.status}`);
          // Fall back to straight line using coords if we have them
          if (requester?.lat && requester?.lng && topRecHospital?.lat && topRecHospital?.lng) {
            setRouteCoords([[requester.lat, requester.lng], [topRecHospital.lat, topRecHospital.lng]]);
            setRouteSource("straight");
          }
          return;
        }

        const data = await res.json();
        const coords: [number, number][] = data.coordinates;

        if (!coords || coords.length < 2) {
          console.warn("[MapComponent] Route response had no usable coordinates:", data);
          return;
        }

        setRouteCoords(coords);
        setRouteSource(data.source === "openrouteservice" ? "ors" : "straight");
      } catch (err) {
        console.error("[MapComponent] Failed to fetch route:", err);
      } finally {
        setLoadingRoute(false);
      }
    }

    fetchRoute();
  }, [requester?.id, topRecHospital?.id]);

  if (!requester) {
    return (
      <div className="w-full h-48 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center">
        <p className="text-slate-500 text-sm">Select a requester hospital to show the map</p>
      </div>
    );
  }

  if (!requester.lat || !requester.lng) {
    return (
      <div className="w-full h-48 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-center">
        <p className="text-slate-500 text-sm">
          No coordinates for <strong>{requester.name}</strong> — add lat/lng to the hospital record
        </p>
      </div>
    );
  }

  const center: [number, number] = [requester.lat, requester.lng];

  return (
    <div className="w-full h-64 md:h-80 bg-slate-50 rounded-xl overflow-hidden border border-slate-200 shadow-inner relative z-0">
      <MapContainer center={center} zoom={11} className="w-full h-full relative z-[1]" scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Requester Marker */}
        <Marker position={center} icon={RequesterIcon}>
          <Popup>
            <strong>{requester.name}</strong>
            <br />
            (Requester)
          </Popup>
        </Marker>

        {/* Recommended Hospital Markers */}
        {recommendations.map((rec, idx) => {
          const h = hospitals.find((h) => h.id === rec.hospital_id);
          if (!h?.lat || !h?.lng) return null;
          return (
            <Marker key={rec.hospital_id} position={[h.lat, h.lng]}>
              <Popup>
                <strong>{h.name}</strong>
                <br />
                {rec.available_units} Units Available
                <br />
                #{idx + 1} Recommendation
              </Popup>
            </Marker>
          );
        })}

        {/* Route line */}
        {routeCoords.length >= 2 && (
          <Polyline
            positions={routeCoords}
            color="#0B3A8D"
            weight={4}
            opacity={0.75}
            dashArray={routeSource === "straight" ? "6, 10" : undefined}
          />
        )}
      </MapContainer>

      {loadingRoute && (
        <div className="absolute top-2 right-2 bg-white/90 px-3 py-1 rounded-full text-xs shadow backdrop-blur z-[1000] flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          Calculating route…
        </div>
      )}

      {routeSource === "straight" && !loadingRoute && (
        <div className="absolute bottom-2 right-2 bg-white/80 px-2 py-1 rounded-full text-[10px] text-slate-500 shadow backdrop-blur z-[1000]">
          Straight-line estimate
        </div>
      )}
    </div>
  );
}
