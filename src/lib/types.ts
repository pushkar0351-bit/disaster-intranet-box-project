export type UserRole = "citizen" | "responder";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  sector: string;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export type ResourceCategory =
  | "emergency"
  | "healthcare"
  | "agriculture"
  | "education";

export interface OfflineResource {
  id: string;
  title: string;
  category: ResourceCategory;
  subcategory: string;
  summary: string;
  content: string[];
  checklist?: string[];
  fileSize: string;
  readTime: string;
  priority: "critical" | "high" | "standard";
  offlinePack: string;
  updatedAt: string;
  views: number;
}

export interface SosRequest {
  id: string;
  citizenName: string;
  sector: string;
  category: "Medical" | "Rescue" | "Food & Water" | "Power / Comms";
  severity: "Critical" | "High" | "Moderate";
  description: string;
  peopleCount: number;
  status: "Open" | "Dispatched" | "Resolved";
  createdAt: string;
}

export interface ShelterZone {
  id: string;
  name: string;
  sector: string;
  capacity: number;
  occupied: number;
  powerBackup: string;
  waterStatus: "Sufficient" | "Low" | "Critical";
  medicalUnit: boolean;
}

export interface MedicalSupply {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  coldChain: boolean;
}

export interface QuizQuestion {
  id: string;
  moduleId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AlertBroadcast {
  active: boolean;
  title: string;
  message: string;
  severity: "warning" | "critical" | "info";
  issuedAt: string;
  issuedBy: string;
}

export interface NodeTelemetry {
  nodeId: string;
  ssid: string;
  gatewayIp: string;
  hardware: string;
  uptimeSeconds: number;
  cpuTempC: number;
  cpuLoadPct: number;
  ramUsedGb: number;
  ramTotalGb: number;
  storageUsedGb: number;
  storageTotalGb: number;
  solarBatteryPct: number;
  solarInputWatts: number;
  ecoMode: boolean;
  connectedClients: number;
  requestsPerMin: number;
  internetStatus: "OFFLINE (LOCAL MESH)";
  hourlyTraffic: {
    hour: string;
    clients: number;
    requests: number;
  }[];
  storageBreakdown: {
    module: string;
    gb: number;
    color: string;
  }[];
}

export interface ActivityEvent {
  id: string;
  type: "sos" | "download" | "system" | "auth";
  message: string;
  sector: string;
  timestamp: string;
}
