"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BatteryCharging,
  BookOpen,
  Building2,
  HardDrive,
  HeartPulse,
  Radio,
  Siren,
  Sprout,
  Users,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ActivityEvent,
  NodeTelemetry,
  ShelterZone,
  SosRequest,
} from "@/lib/types";

function formatUptime(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${h}h ${m}m`;
}

export default function DashboardOverviewPage() {
  const [telemetry, setTelemetry] = useState<NodeTelemetry | null>(null);
  const [activities, setActivities] = useState<ActivityEvent[]>([]);
  const [sosList, setSosList] = useState<SosRequest[]>([]);
  const [shelters, setShelters] = useState<ShelterZone[]>([]);
  const [togglingEco, setTogglingEco] = useState(false);

  const loadOverview = async () => {
    try {
      const [telRes, sosRes, opsRes] = await Promise.all([
        fetch("/api/telemetry", { cache: "no-store" }),
        fetch("/api/sos", { cache: "no-store" }),
        fetch("/api/operations", { cache: "no-store" }),
      ]);
      if (telRes.ok) {
        const telData = (await telRes.json()) as {
          telemetry: NodeTelemetry;
          activities: ActivityEvent[];
        };
        setTelemetry(telData.telemetry);
        setActivities(telData.activities);
      }
      if (sosRes.ok) {
        const sosData = (await sosRes.json()) as { sosRequests: SosRequest[] };
        setSosList(sosData.sosRequests);
      }
      if (opsRes.ok) {
        const opsData = (await opsRes.json()) as { shelters: ShelterZone[] };
        setShelters(opsData.shelters);
      }
    } catch {
      // Ignore transient errors
    }
  };

  useEffect(() => {
    void loadOverview();
    const id = setInterval(loadOverview, 10000);
    return () => clearInterval(id);
  }, []);

  const handleToggleEco = async () => {
    setTogglingEco(true);
    try {
      const res = await fetch("/api/telemetry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggleEco" }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          telemetry: NodeTelemetry;
          activities: ActivityEvent[];
        };
        setTelemetry(data.telemetry);
        setActivities(data.activities);
      }
    } finally {
      setTogglingEco(false);
    }
  };

  const openSosCount = sosList.filter((s) => s.status !== "Resolved").length;
  const totalCap = shelters.reduce((a, b) => a + b.capacity, 0);
  const totalOcc = shelters.reduce((a, b) => a + b.occupied, 0);
  const freeBeds = Math.max(0, totalCap - totalOcc);

  return (
    <div className="space-y-6 animate-fadeInUp">
      {/* Command Header */}
      <div className="glass-panel flex flex-col justify-between gap-4 rounded-3xl p-6 md:flex-row md:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            {telemetry?.nodeId ?? "RESQ-PI5-WARD04"} · Uptime{" "}
            {telemetry ? formatUptime(telemetry.uptimeSeconds) : "14h 28m"}
          </div>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Local Intranet Command Overview
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Serving preloaded emergency, medical, agricultural, and educational
            packs on{" "}
            <span className="font-mono text-cyan-300">
              {telemetry?.ssid ?? "ResQBox-Emergency-5G"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => void handleToggleEco()}
            disabled={togglingEco}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
              telemetry?.ecoMode
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            <Zap className="h-4 w-4 text-amber-300" />
            {telemetry?.ecoMode ? "Solar Eco: ON" : "Enable Solar Eco"}
          </button>

          <Link
            href="/dashboard/emergency"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-500/20 transition hover:brightness-110"
          >
            <Siren className="h-4 w-4" />
            Log / Dispatch SOS
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Connected Citizens
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-white">
            {telemetry?.connectedClients ?? 64}
          </p>
          <p className="mt-1 text-xs text-cyan-300">
            {telemetry?.requestsPerMin ?? 195} local req/min · 0 KB WAN
          </p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Active SOS Tickets
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Siren className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-white">
            {openSosCount}
          </p>
          <p className="mt-1 text-xs text-rose-300">
            {sosList.filter((s) => s.severity === "Critical").length} critical
            priority active
          </p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Shelter Beds Available
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-white">
            {freeBeds}
          </p>
          <p className="mt-1 text-xs text-emerald-300">
            {totalOcc} / {totalCap} occupied across {shelters.length} zones
          </p>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Solar UPS &amp; Storage
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
              <BatteryCharging className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono text-3xl font-extrabold text-white">
            {telemetry?.solarBatteryPct ?? 86}%
          </p>
          <p className="mt-1 text-xs text-amber-300">
            {telemetry?.storageUsedGb ?? 74.6} GB /{" "}
            {telemetry?.storageTotalGb ?? 128} GB offline vault
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Traffic Chart */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Hourly Citizen Connections &amp; Intranet Requests
              </h2>
              <p className="text-xs text-slate-400">
                Local Wi-Fi AP traffic handled by Raspberry Pi 5 (no internet)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-[11px] font-semibold text-cyan-300">
              <Activity className="h-3.5 w-3.5" /> Live Mesh
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={telemetry?.hourlyTraffic ?? []}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cliGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.12)"
                />
                <XAxis
                  dataKey="hour"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                    borderColor: "rgba(56, 189, 248, 0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  name="Requests/min"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  fill="url(#reqGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="clients"
                  name="Connected Devices"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#cliGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Storage Breakdown Chart */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Offline Vault Storage (GB)
              </h2>
              <p className="text-xs text-slate-400">
                128 GB NVMe preloaded knowledge packs
              </p>
            </div>
            <HardDrive className="h-5 w-5 text-indigo-400" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={telemetry?.storageBreakdown ?? []}
                layout="vertical"
                margin={{ top: 5, right: 16, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148,163,184,0.1)"
                  horizontal={false}
                />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="module"
                  stroke="#cbd5e1"
                  fontSize={11}
                  width={122}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(15, 23, 42, 0.95)",
                    borderColor: "rgba(99, 102, 241, 0.35)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#f8fafc",
                  }}
                />
                <Bar dataKey="gb" name="Size (GB)" radius={[0, 8, 8, 0]}>
                  {(telemetry?.storageBreakdown ?? []).map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Launch Modules */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Emergency & SOS",
            sub: "Dispatch queue & shelters",
            href: "/dashboard/emergency",
            icon: Siren,
            accent: "text-rose-300 bg-rose-500/15",
          },
          {
            title: "Healthcare & First Aid",
            sub: "Triage, CPR & med stock",
            href: "/dashboard/healthcare",
            icon: HeartPulse,
            accent: "text-emerald-300 bg-emerald-500/15",
          },
          {
            title: "Agricultural Advisory",
            sub: "Crop rescue & pest IPM",
            href: "/dashboard/agriculture",
            icon: Sprout,
            accent: "text-amber-300 bg-amber-500/15",
          },
          {
            title: "Education & Quizzes",
            sub: "Kiwix STEM & live quiz",
            href: "/dashboard/education",
            icon: BookOpen,
            accent: "text-indigo-300 bg-indigo-500/15",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="glass-card glass-card-hover flex items-center justify-between rounded-2xl p-4"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{card.title}</p>
                  <p className="text-xs text-slate-400">{card.sub}</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </Link>
          );
        })}
      </div>

      {/* Bottom Row: Open SOS + Activity Feed */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">
              Priority SOS Dispatch Queue
            </h2>
            <Link
              href="/dashboard/emergency"
              className="text-xs font-semibold text-cyan-300 hover:underline"
            >
              Manage all &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {sosList.slice(0, 4).map((sos) => (
              <div
                key={sos.id}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-white/10 bg-slate-900/65 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {sos.id}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        sos.severity === "Critical"
                          ? "bg-rose-500/20 text-rose-300"
                          : sos.severity === "High"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-sky-500/20 text-sky-300"
                      }`}
                    >
                      {sos.severity}
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {sos.citizenName}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300 line-clamp-1">
                    {sos.description}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded-lg bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                    {sos.sector.split(" ")[0]} {sos.sector.split(" ")[1]}
                  </span>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      sos.status === "Resolved"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : sos.status === "Dispatched"
                        ? "bg-cyan-500/20 text-cyan-300"
                        : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {sos.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-5">
          <h2 className="mb-4 text-base font-bold text-white">
            Local Node Event Stream
          </h2>
          <div className="space-y-3">
            {activities.slice(0, 6).map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 rounded-2xl border border-white/5 bg-slate-900/55 p-3"
              >
                <span
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                    act.type === "sos"
                      ? "bg-rose-400"
                      : act.type === "download"
                      ? "bg-cyan-400"
                      : act.type === "system"
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-relaxed text-slate-200">
                    {act.message}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-400">
                    {act.sector} ·{" "}
                    {new Date(act.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
