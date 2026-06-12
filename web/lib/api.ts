// API client for Rakta (Mock Data for Demo)

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export type District = { id: number; code: string; name: string };
export const getDistricts = async (): Promise<District[]> => {
  await delay(300);
  return [
    { id: 1, code: "KA-BLR", name: "Bengaluru Urban" },
    { id: 2, code: "KA-MNG", name: "Mangaluru" },
  ];
};

export type Hospital = {
  id: number;
  hospital_code: string;
  name: string;
  district_id: number;
  address: string;
  lat: number | null;
  lng: number | null;
  verified: boolean;
};
export const getHospitals = async (district?: string): Promise<Hospital[]> => {
  await delay(400);
  return [
    { id: 1, hospital_code: "cdsimer", name: "CDSIMER Hospital", district_id: 1, address: "Bengaluru, KA", lat: 12.9716, lng: 77.5946, verified: true },
    { id: 2, hospital_code: "fortis", name: "Fortis Healthcare", district_id: 1, address: "Bannerghatta Rd, Bengaluru", lat: 12.8945, lng: 77.5973, verified: true },
    { id: 3, hospital_code: "apollo", name: "Apollo Hospitals", district_id: 1, address: "Jayanagar, Bengaluru", lat: 12.9226, lng: 77.5945, verified: false },
  ];
};

export type InventoryLatest = {
  hospital_id: number;
  snapshot_date: string;
  units: Record<string, number>;
};
export const getLatestInventory = async (hospital_id: number): Promise<InventoryLatest> => {
  await delay(300);
  return {
    hospital_id,
    snapshot_date: new Date().toISOString().split("T")[0],
    units: { "O+": 42, "A+": 28, "B+": 35, "AB+": 12, "O-": 5, "A-": 3, "B-": 4, "AB-": 1 },
  };
};

export type ManualInventoryPayload = {
  hospital_id: number;
  snapshot_date: string;
  rows: { blood_group: string; units: number }[];
};

export const uploadInventoryCSV = async (hospitalId: number, formData: unknown) => {
  await delay(800);
  // Simulating successful upload
  return { status: "success", hospital_id: hospitalId, snapshot_date: new Date().toISOString().split("T")[0] };
};

export const uploadInventoryManual = async (payload: ManualInventoryPayload) => {
  await delay(500);
  return { status: "success", hospital_id: payload.hospital_id, snapshot_date: payload.snapshot_date };
};

export type ForecastRecord = {
  id: number;
  district_id: number;
  blood_group: string;
  forecast_date: string;
  predicted_units: number;
  generated_at: string;
};
export const getForecasts = async (district_id: number): Promise<ForecastRecord[]> => {
  await delay(400);
  const groups = ["O+", "A+", "B+", "AB+", "O-"];
  const forecasts: ForecastRecord[] = [];
  const baseDate = new Date();
  for (let i = 0; i < 7; i++) {
    const fDate = new Date(baseDate);
    fDate.setDate(fDate.getDate() + i);
    groups.forEach((g, j) => {
      forecasts.push({
        id: i * 10 + j,
        district_id,
        blood_group: g,
        forecast_date: fDate.toISOString().split("T")[0],
        predicted_units: Math.floor(Math.random() * 50) + 10,
        generated_at: baseDate.toISOString(),
      });
    });
  }
  return forecasts;
};

export type Alert = {
  id: number;
  type: string;
  severity: "safe" | "watch" | "risk";
  district_id: number;
  hospital_id?: number;
  blood_group: string;
  message: string;
  created_at: string;
};
export const getAlerts = async (district_id: number): Promise<Alert[]> => {
  await delay(300);
  return [
    { id: 1, type: "shortage_risk", severity: "risk", district_id, blood_group: "O-", message: "Critical shortage of O- expected in 48 hrs.", created_at: new Date().toISOString() },
    { id: 2, type: "low_inventory", severity: "watch", district_id, blood_group: "A-", message: "A- inventory dropping below 3-day average.", created_at: new Date(Date.now() - 86400000).toISOString() },
    { id: 3, type: "demand_spike", severity: "risk", district_id, blood_group: "B+", message: "Abnormal surge in B+ requests detected.", created_at: new Date(Date.now() - 3600000).toISOString() },
  ];
};

export type EtaResponse = {
  from_hospital_id: number;
  to_hospital_id: number;
  distance_meters: number;
  duration_seconds: number;
  source: "cache" | "fresh";
  provider: string;
  expires_at: string;
  maps_deep_link?: string;
};
export const getEta = async (from_hospital_id: number, to_hospital_id: number): Promise<EtaResponse> => {
  await delay(200);
  return {
    from_hospital_id,
    to_hospital_id,
    distance_meters: 4500,
    duration_seconds: 900,
    source: "fresh",
    provider: "google",
    expires_at: new Date(Date.now() + 86400000).toISOString(),
    maps_deep_link: "https://maps.google.com",
  };
};

export type Recommendation = {
  hospital_id: number;
  hospital_name: string;
  hospital_code: string;
  district_id: number;
  available_units: number;
  snapshot_date: string;
  distance_meters: number;
  duration_seconds: number;
  maps_deep_link?: string;
  same_district: boolean;
  fallback_reason?: string | null;
  verified: boolean;
};
export const getRecommendations = async (
  requester_hospital_id: number,
  blood_group: string,
  units: number,
  emergency = false
): Promise<Recommendation[]> => {
  await delay(600);
  // Simulating stale data for Apollo to show the warnings
  return [
    { hospital_id: 2, hospital_name: "Fortis Healthcare", hospital_code: "fortis", district_id: 1, available_units: 15, snapshot_date: new Date().toISOString().split("T")[0], distance_meters: 3200, duration_seconds: 600, same_district: true, maps_deep_link: "https://maps.google.com", verified: true },
    { hospital_id: 3, hospital_name: "Apollo Hospitals", hospital_code: "apollo", district_id: 1, available_units: 8, snapshot_date: new Date(Date.now() - 4 * 86400000).toISOString().split("T")[0], distance_meters: 8500, duration_seconds: 1800, same_district: true, maps_deep_link: "https://maps.google.com", verified: false },
  ];
};

export type Transfer = {
  id: number;
  from_hospital_id: number;
  to_hospital_id: number;
  blood_group: string;
  units: number;
  status: "requested" | "accepted" | "dispatched" | "received" | "closed";
  updated_at?: string | null;
  from_hospital_name?: string;
  to_hospital_name?: string;
  priority: "Normal" | "Emergency";
  eta_seconds?: number;
  notes?: string;
};
export const getTransfers = async (hospital_id: number): Promise<Transfer[]> => {
  await delay(500);
  return [
    { id: 101, from_hospital_id: 2, to_hospital_id: 1, blood_group: "O+", units: 5, status: "dispatched", updated_at: new Date().toISOString(), priority: "Normal", eta_seconds: 1800, notes: "Regular dispatch using ambient transport." },
    { id: 102, from_hospital_id: 1, to_hospital_id: 3, blood_group: "A-", units: 2, status: "requested", updated_at: new Date().toISOString(), priority: "Emergency", eta_seconds: undefined, notes: "Critical trauma patient in ER. ETA pending acceptance." },
    { id: 103, from_hospital_id: 3, to_hospital_id: 1, blood_group: "B+", units: 10, status: "received", updated_at: new Date(Date.now() - 86400000).toISOString(), priority: "Normal", notes: "Routine restock." },
  ];
};

export const createTransfer = async (payload: any): Promise<Transfer> => {
  await delay(600);
  return {
    id: 104,
    from_hospital_id: payload.from_hospital_id,
    to_hospital_id: payload.to_hospital_id,
    blood_group: payload.blood_group,
    units: payload.units,
    status: "requested",
    priority: payload.priority || "Normal",
    eta_seconds: payload.eta_seconds,
    notes: payload.notes,
    updated_at: new Date().toISOString(),
  };
};

export const updateTransferStatus = async (transfer_id: number, payload: any): Promise<Transfer> => {
  await delay(500);
  return {
    id: transfer_id,
    from_hospital_id: 2,
    to_hospital_id: 1,
    blood_group: "O+",
    units: 5,
    status: payload.status,
    priority: "Normal",
    updated_at: new Date().toISOString(),
  };
};

export type LeadPayload = {
  name: string;
  hospital: string;
  district: string;
  email: string;
  phone: string;
  message: string;
};
export const submitLead = async (payload: LeadPayload) => {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to submit lead");
  return res.json();
};

// ── Audit Logs ────────────────────────────────────────────────────────────
export type AuditLog = {
  id: number;
  actor_user_id: string;
  hospital_id: number;
  action_type: string;
  entity_type: string;
  entity_id: string;
  timestamp: string;
  metadata: any;
};

export const getAuditLogs = async (hospital_id?: number): Promise<AuditLog[]> => {
  await delay(500);
  return [
    {
      id: 1001,
      actor_user_id: "user_req_admin",
      hospital_id: 1,
      action_type: "CREATE",
      entity_type: "TransferRequest",
      entity_id: "102",
      timestamp: new Date().toISOString(),
      metadata: { priority: "Emergency", units: 2, blood_group: "A-" },
    },
    {
      id: 1002,
      actor_user_id: "user_donor_admin",
      hospital_id: 2,
      action_type: "UPDATE_STATUS",
      entity_type: "TransferRequest",
      entity_id: "101",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      metadata: { old_status: "accepted", new_status: "dispatched" },
    },
    {
      id: 1003,
      actor_user_id: "system",
      hospital_id: 1,
      action_type: "INVENTORY_UPLOAD",
      entity_type: "InventorySnapshot",
      entity_id: "INV-2026-03-22",
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      metadata: { method: "CSV", override_rows: 8 },
    },
  ];
};
