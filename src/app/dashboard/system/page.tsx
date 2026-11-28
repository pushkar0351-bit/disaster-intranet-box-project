"use client";

import React, { useEffect, useState } from "react";
import {
  BatteryCharging,
  CheckCircle2,
  Cpu,
  HardDrive,
  Megaphone,
  Server,
  Thermometer,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { AlertBroadcast, NodeTelemetry } from "@/lib/types";

export default function SystemTelemetryPage() {
  const [telemetry, setTelemetry] = useState<NodeTelemetry | null>(null);
  const [alertForm, setAlertForm] = useState<AlertBroadcast>({
    active: true,
    title: "",
    message: "",
    severity: "warning",
    issuedAt: "",
    issuedBy: "Node Operator",
  });
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const loadTelemetry = async () => {
    const res = await fetch("/api/telemetry", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as {
        telemetry: NodeTelemetry;
        alert: AlertBroadcast;
      };
      setTelemetry(d.telemetry);
      setAlertForm(d.alert);
    }
  };

  useEffect(() => {
    void loadTelemetry();
  }, []);

  const triggerAction = async (
    payload: Record<string, unknown>,
    note?: string
  ) => {
    const res = await fetch("/api/telemetry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const d = (await res.json()) as {
        telemetry: NodeTelemetry;
        alert: AlertBroadcast;
      };
      setTelemetry(d.telemetry);
      setAlertForm(d.alert);
      if (note) {
        setSavedMsg(note);
        setTimeout(() => setSavedMsg(null), 2500);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
          <Cpu className="h-3.5 w-3.5" /> Raspberry Pi 5 Edge Hardware
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
          Pi Node Telemetry &amp; Broadcast Controls
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Monitor local Raspberry Pi health, simulate citizen Wi-Fi load, and
          manage ward-wide emergency alert banners.
        </p>
      </div>

      {/* Hardware Telemetry Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <Thermometer className="h-4 w-4 text-amber-400" />
            SoC Temperature &amp; Load
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-white">
            {telemetry?.cpuTempC ?? 48.5}°C{" "}
            <span className="text-sm font-normal text-slate-400">
              ({telemetry?.cpuLoadPct ?? 34}% CPU)
            </span>
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <Server className="h-4 w-4 text-indigo-400" />
            Memory Allocation
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-white">
            {telemetry?.ramUsedGb ?? 3.1} / {telemetry?.ramTotalGb ?? 8.0} GB
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <BatteryCharging className="h-4 w-4 text-emerald-400" />
            Solar LiFePO4 UPS
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-emerald-300">
            {telemetry?.solarBatteryPct ?? 86}%{" "}
            <span className="text-xs font-normal text-slate-400">
              (+{telemetry?.solarInputWatts ?? 36}W)
            </span>
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="flex items-center gap-2 text-xs text-slate-400">
            <Wifi className="h-4 w-4 text-cyan-400" />
            Active Wi-Fi Clients
          </p>
          <p className="mt-2 font-mono text-2xl font-extrabold text-white">
            {telemetry?.connectedClients ?? 64}
          </p>
        </div>
      </div>

      {/* Controls & Broadcast Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-white">
            Interactive Node Simulation Controls
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Demonstrate power-saving and traffic scaling live during project
            presentations.
          </p>

          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white">
                    Solar Eco Power Mode
                  </p>
                  <p className="text-xs text-slate-400">
                    Caps ARM clock &amp; lowers Wi-Fi TX power for overnight run
                  </p>
                </div>
                <button
                  onClick={() =>
                    void triggerAction(
                      { action: "toggleEco" },
                      "Power mode updated on node."
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    telemetry?.ecoMode
                      ? "bg-emerald-500 text-slate-950"
                      : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
                  }`}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {telemetry?.ecoMode ? "Enabled" : "Disabled"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
              <p className="text-sm font-bold text-white">
                Simulate Citizen Wi-Fi Surge
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Adjust active captive portal devices on 192.168.4.1
              </p>
              <div className="mt-3 flex gap-2.5">
                <button
                  onClick={() =>
                    void triggerAction({ action: "simulateClients", delta: 15 })
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/30"
                >
                  <Users className="h-3.5 w-3.5" /> +15 Citizens
                </button>
                <button
                  onClick={() =>
                    void triggerAction({ action: "simulateClients", delta: -10 })
                  }
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                >
                  -10 Citizens
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-xs">
              <p className="flex items-center gap-2 font-bold text-white">
                <HardDrive className="h-4 w-4 text-indigo-400" />
                Hardware Profile
              </p>
              <p className="mt-1.5 font-mono text-[11px] text-slate-300">
                {telemetry?.hardware ??
                  "Raspberry Pi 5 · 8GB RAM · 128GB NVMe + Solar UPS"}
              </p>
              <p className="mt-1 font-mono text-[11px] text-cyan-300">
                Stack: hostapd + dnsmasq + Next.js App Router + Local JSON/ZIM
              </p>
            </div>
          </div>
        </div>

        {/* Emergency Broadcast Form */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Megaphone className="h-5 w-5 text-amber-400" />
            Captive Portal Emergency Alert Banner
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Update or clear the live banner broadcast to every citizen connected
            to ResQBox.
          </p>

          {savedMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Alert Headline
                </label>
                <input
                  type="text"
                  value={alertForm.title}
                  onChange={(e) =>
                    setAlertForm((p) => ({ ...p, title: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/70"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Severity Level
                </label>
                <select
                  value={alertForm.severity}
                  onChange={(e) =>
                    setAlertForm((p) => ({
                      ...p,
                      severity: e.target.value as AlertBroadcast["severity"],
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-xs text-white outline-none"
                >
                  <option value="critical">Critical (Red)</option>
                  <option value="warning">Warning (Amber)</option>
                  <option value="info">Advisory (Cyan)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Broadcast Message
              </label>
              <textarea
                rows={3}
                value={alertForm.message}
                onChange={(e) =>
                  setAlertForm((p) => ({ ...p, message: e.target.value }))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/70"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  void triggerAction(
                    {
                      action: "setAlert",
                      alert: { ...alertForm, active: true },
                    },
                    "Live emergency broadcast published to all connected clients!"
                  )
                }
                className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110"
              >
                Publish Live Alert
              </button>

              <button
                type="button"
                onClick={() =>
                  void triggerAction(
                    {
                      action: "setAlert",
                      alert: { ...alertForm, active: false },
                    },
                    "Alert banner cleared."
                  )
                }
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                Clear Active Banner
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
