import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  INITIAL_MEDICAL_SUPPLIES,
  INITIAL_SHELTERS,
  OFFLINE_RESOURCES,
} from "@/data/offlineCatalog";
import {
  ActivityEvent,
  AlertBroadcast,
  MedicalSupply,
  NodeTelemetry,
  PublicUser,
  ShelterZone,
  SosRequest,
  User,
} from "@/lib/types";

interface RuntimeState {
  users: User[];
  sosRequests: SosRequest[];
  shelters: ShelterZone[];
  medicalSupplies: MedicalSupply[];
  alert: AlertBroadcast;
  ecoMode: boolean;
  simulatedClientsOffset: number;
  resourceViews: Record<string, number>;
  activities: ActivityEvent[];
  bootTimeMs: number;
}

const DATA_DIR = path.join(process.cwd(), "data");
const STATE_FILE = path.join(DATA_DIR, "runtime-state.json");
const SESSION_SECRET =
  process.env.RESQBOX_SESSION_SECRET || "resqbox-pi-local-intranet-secret-2026";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function sanitizeUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...rest } = user;
  return rest;
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { uid?: string };
    return parsed.uid || null;
  } catch {
    return null;
  }
}

function createInitialState(): RuntimeState {
  const now = Date.now();
  return {
    users: [
      {
        id: "usr-responder-1",
        name: "Dr. Aarav Sharma",
        email: "responder@resqbox.local",
        role: "responder",
        sector: "Sector 1 (Command Post)",
        passwordHash: hashPassword("resq1234"),
        createdAt: new Date(now - 86400_000 * 3).toISOString(),
      },
      {
        id: "usr-citizen-1",
        name: "Meera Nair",
        email: "citizen@resqbox.local",
        role: "citizen",
        sector: "Sector 2 (Market Square)",
        passwordHash: hashPassword("citizen123"),
        createdAt: new Date(now - 86400_000 * 2).toISOString(),
      },
    ],
    sosRequests: [
      {
        id: "SOS-1042",
        citizenName: "Ramesh Verma",
        sector: "Sector 4 (Riverbank)",
        category: "Rescue",
        severity: "Critical",
        description:
          "Water level rose 1.2m near Old Bridge Lane; 4 elderly residents stranded on 2nd floor.",
        peopleCount: 4,
        status: "Dispatched",
        createdAt: new Date(now - 24 * 60_000).toISOString(),
      },
      {
        id: "SOS-1041",
        citizenName: "Anita Deshmukh",
        sector: "Sector 2 (Market Square)",
        category: "Medical",
        severity: "High",
        description:
          "Need insulin cold-pack refill and pediatric ORS at Community Auditorium relief wing.",
        peopleCount: 2,
        status: "Open",
        createdAt: new Date(now - 52 * 60_000).toISOString(),
      },
      {
        id: "SOS-1039",
        citizenName: "Kishan Patel",
        sector: "Sector 3 (Agro Belt)",
        category: "Food & Water",
        severity: "Moderate",
        description:
          "35 villagers sheltered at KVK Barn need chlorine tablets and dry rations for evening.",
        peopleCount: 35,
        status: "Open",
        createdAt: new Date(now - 110 * 60_000).toISOString(),
      },
      {
        id: "SOS-1036",
        citizenName: "Farah Siddiqui",
        sector: "Sector 1 (North Ridge)",
        category: "Power / Comms",
        severity: "Moderate",
        description:
          "Solar inverter trip at Ward B medical tent; spare 12V fuse requested.",
        peopleCount: 1,
        status: "Resolved",
        createdAt: new Date(now - 190 * 60_000).toISOString(),
      },
    ],
    shelters: INITIAL_SHELTERS,
    medicalSupplies: INITIAL_MEDICAL_SUPPLIES,
    alert: {
      active: true,
      title: "FLASH FLOOD ADVISORY — RIVERBANK SECTOR 4",
      message:
        "Upstream spillway release active. Citizens near Sector 4 must relocate to Govt. Engineering College Hall A. Local Mesh SSID: ResQBox-Emergency-5G remains online 24/7.",
      severity: "warning",
      issuedAt: new Date(now - 35 * 60_000).toISOString(),
      issuedBy: "Dr. Aarav Sharma (Node Admin)",
    },
    ecoMode: false,
    simulatedClientsOffset: 0,
    resourceViews: Object.fromEntries(
      OFFLINE_RESOURCES.map((r) => [r.id, r.views])
    ),
    activities: [
      {
        id: "act-1",
        type: "sos",
        message: "Rescue boat team dispatched to SOS-1042 (Old Bridge Lane)",
        sector: "Sector 4",
        timestamp: new Date(now - 12 * 60_000).toISOString(),
      },
      {
        id: "act-2",
        type: "download",
        message: "18 citizen phones synced WHO-FieldMed-Core.zim offline pack",
        sector: "Sector 2",
        timestamp: new Date(now - 29 * 60_000).toISOString(),
      },
      {
        id: "act-3",
        type: "system",
        message: "Solar MPPT charge controller stabilized at 86% battery reserve",
        sector: "Pi Node-01",
        timestamp: new Date(now - 47 * 60_000).toISOString(),
      },
      {
        id: "act-4",
        type: "auth",
        message: "Sector 3 Agro Volunteer logged in via local captive portal",
        sector: "Sector 3",
        timestamp: new Date(now - 74 * 60_000).toISOString(),
      },
    ],
    bootTimeMs: now - 1000 * 60 * 60 * 14 - 1000 * 60 * 28,
  };
}

let memoryState: RuntimeState | null = null;

function loadState(): RuntimeState {
  if (memoryState) return memoryState;
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf8");
      memoryState = JSON.parse(raw) as RuntimeState;
      return memoryState;
    }
  } catch {
    // Fallback cleanly to fresh initial state
  }
  memoryState = createInitialState();
  saveState(memoryState);
  return memoryState;
}

function saveState(state: RuntimeState): void {
  memoryState = state;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    // Keep memoryState valid even on read-only filesystems
  }
}

export function getUsers(): User[] {
  return loadState().users;
}

export function findUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase();
  return loadState().users.find((u) => u.email.toLowerCase() === normalized);
}

export function findUserById(id: string): User | undefined {
  return loadState().users.find((u) => u.id === id);
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: "citizen" | "responder";
  sector: string;
}): PublicUser {
  const state = loadState();
  const newUser: User = {
    id: `usr-${crypto.randomBytes(4).toString("hex")}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    role: input.role,
    sector: input.sector.trim() || "Sector 1 (North Ridge)",
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  state.users.push(newUser);
  state.activities.unshift({
    id: `act-${Date.now()}`,
    type: "auth",
    message: `New ${newUser.role} registered: ${newUser.name}`,
    sector: newUser.sector,
    timestamp: new Date().toISOString(),
  });
  state.activities = state.activities.slice(0, 15);
  saveState(state);
  return sanitizeUser(newUser);
}

export function getSosRequests(): SosRequest[] {
  return loadState().sosRequests;
}

export function addSosRequest(
  input: Omit<SosRequest, "id" | "status" | "createdAt">
): SosRequest {
  const state = loadState();
  const nextNum = 1043 + state.sosRequests.length;
  const created: SosRequest = {
    ...input,
    id: `SOS-${nextNum}`,
    status: "Open",
    createdAt: new Date().toISOString(),
  };
  state.sosRequests.unshift(created);
  state.activities.unshift({
    id: `act-${Date.now()}`,
    type: "sos",
    message: `${created.severity} ${created.category} SOS logged by ${created.citizenName}`,
    sector: created.sector,
    timestamp: created.createdAt,
  });
  state.activities = state.activities.slice(0, 15);
  saveState(state);
  return created;
}

export function updateSosStatus(
  id: string,
  status: SosRequest["status"]
): SosRequest | null {
  const state = loadState();
  const target = state.sosRequests.find((item) => item.id === id);
  if (!target) return null;
  target.status = status;
  state.activities.unshift({
    id: `act-${Date.now()}`,
    type: "sos",
    message: `${target.id} marked as ${status}`,
    sector: target.sector,
    timestamp: new Date().toISOString(),
  });
  state.activities = state.activities.slice(0, 15);
  saveState(state);
  return target;
}

export function getShelters(): ShelterZone[] {
  return loadState().shelters;
}

export function updateShelterOccupancy(
  id: string,
  delta: number
): ShelterZone | null {
  const state = loadState();
  const shelter = state.shelters.find((s) => s.id === id);
  if (!shelter) return null;
  shelter.occupied = Math.max(
    0,
    Math.min(shelter.capacity, shelter.occupied + delta)
  );
  saveState(state);
  return shelter;
}

export function getMedicalSupplies(): MedicalSupply[] {
  return loadState().medicalSupplies;
}

export function adjustMedicalSupply(
  id: string,
  delta: number
): MedicalSupply | null {
  const state = loadState();
  const item = state.medicalSupplies.find((m) => m.id === id);
  if (!item) return null;
  item.quantity = Math.max(0, item.quantity + delta);
  saveState(state);
  return item;
}

export function getAlert(): AlertBroadcast {
  return loadState().alert;
}

export function setAlert(alert: AlertBroadcast): AlertBroadcast {
  const state = loadState();
  state.alert = alert;
  state.activities.unshift({
    id: `act-${Date.now()}`,
    type: "system",
    message: alert.active
      ? `Broadcast activated: ${alert.title}`
      : "Emergency broadcast cleared by operator",
    sector: "Pi Node-01",
    timestamp: new Date().toISOString(),
  });
  state.activities = state.activities.slice(0, 15);
  saveState(state);
  return state.alert;
}

export function toggleEcoMode(ecoMode?: boolean): boolean {
  const state = loadState();
  state.ecoMode = typeof ecoMode === "boolean" ? ecoMode : !state.ecoMode;
  state.activities.unshift({
    id: `act-${Date.now()}`,
    type: "system",
    message: state.ecoMode
      ? "Solar Eco Mode enabled (CPU capped 1.5 GHz, Wi-Fi TX balanced)"
      : "High-Performance Mesh Mode restored",
    sector: "Pi Node-01",
    timestamp: new Date().toISOString(),
  });
  state.activities = state.activities.slice(0, 15);
  saveState(state);
  return state.ecoMode;
}

export function adjustSimulatedClients(delta: number): number {
  const state = loadState();
  state.simulatedClientsOffset = Math.max(
    -35,
    Math.min(120, state.simulatedClientsOffset + delta)
  );
  saveState(state);
  return state.simulatedClientsOffset;
}

export function incrementResourceView(id: string): number {
  const state = loadState();
  const current = state.resourceViews[id] ?? 100;
  state.resourceViews[id] = current + 1;
  saveState(state);
  return state.resourceViews[id];
}

export function getResourcesWithViews() {
  const state = loadState();
  return OFFLINE_RESOURCES.map((item) => ({
    ...item,
    views: state.resourceViews[item.id] ?? item.views,
  }));
}

export function getActivities(): ActivityEvent[] {
  return loadState().activities;
}

export function getNodeTelemetry(): NodeTelemetry {
  const state = loadState();
  const secSeed = Math.floor(Date.now() / 4000);
  const wave = Math.sin(secSeed) * 2.5;
  const connectedClients = Math.max(
    6,
    64 + state.simulatedClientsOffset + Math.round(Math.cos(secSeed) * 4)
  );
  const cpuLoadPct = state.ecoMode
    ? Math.max(12, Math.round(24 + wave * 1.6))
    : Math.max(18, Math.round(38 + wave * 2.4));
  const cpuTempC = state.ecoMode
    ? Number((43.2 + wave * 0.4).toFixed(1))
    : Number((49.6 + wave * 0.6).toFixed(1));

  return {
    nodeId: "RESQ-PI5-WARD04",
    ssid: "ResQBox-Emergency-5G",
    gatewayIp: "192.168.4.1",
    hardware: "Raspberry Pi 5 · 8GB RAM · 128GB NVMe + Solar UPS",
    uptimeSeconds: Math.floor((Date.now() - state.bootTimeMs) / 1000),
    cpuTempC,
    cpuLoadPct,
    ramUsedGb: state.ecoMode ? 2.4 : 3.1,
    ramTotalGb: 8.0,
    storageUsedGb: 74.6,
    storageTotalGb: 128.0,
    solarBatteryPct: state.ecoMode ? 88 : 84,
    solarInputWatts: state.ecoMode ? 42 : 36,
    ecoMode: state.ecoMode,
    connectedClients,
    requestsPerMin: Math.round(connectedClients * 2.7 + (state.ecoMode ? 8 : 22)),
    internetStatus: "OFFLINE (LOCAL MESH)",
    hourlyTraffic: [
      { hour: "06:00", clients: 22, requests: 68 },
      { hour: "08:00", clients: 35, requests: 112 },
      { hour: "10:00", clients: 48, requests: 158 },
      { hour: "12:00", clients: 57, requests: 194 },
      { hour: "14:00", clients: 61, requests: 215 },
      { hour: "16:00", clients: connectedClients, requests: Math.round(connectedClients * 3.1) },
    ],
    storageBreakdown: [
      { module: "Education (Kiwix)", gb: 34.2, color: "#6366f1" },
      { module: "Healthcare & WHO", gb: 18.4, color: "#10b981" },
      { module: "Emergency Maps", gb: 12.8, color: "#f43f5e" },
      { module: "Agriculture Packs", gb: 9.2, color: "#f59e0b" },
    ],
  };
}
