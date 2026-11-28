"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  BookOpen,
  Cpu,
  HardDrive,
  HeartPulse,
  Lock,
  Radio,
  Server,
  ShieldCheck,
  Siren,
  Sprout,
  Wifi,
  Zap,
} from "lucide-react";
import { NodeTelemetry } from "@/lib/types";

const PILLARS = [
  {
    title: "Emergency & SOS",
    href: "/dashboard/emergency",
    icon: Siren,
    color: "from-rose-500 to-orange-500",
    border: "hover:border-rose-500/40",
    stats: "Live SOS Queue · 4 Shelters",
    desc: "Submit local distress beacons, inspect flood/earthquake SOPs, and track ward shelter capacity completely offline.",
  },
  {
    title: "Healthcare & First Aid",
    href: "/dashboard/healthcare",
    icon: HeartPulse,
    color: "from-emerald-500 to-teal-500",
    border: "hover:border-emerald-500/40",
    stats: "WHO Trauma Guides · Symptom Triage",
    desc: "Interactive offline symptom triage, CPR & bleeding protocols, ORS mixing guides, and medical camp cold-chain stock.",
  },
  {
    title: "Agricultural Advisory",
    href: "/dashboard/agriculture",
    icon: Sprout,
    color: "from-amber-500 to-yellow-500",
    border: "hover:border-amber-500/40",
    stats: "Crop Rescue · Pest IPM · Seed Bank",
    desc: "Post-flood soil reclamation steps, organic pest management recipes, livestock care, and drought-tolerant crop plans.",
  },
  {
    title: "Educational Library",
    href: "/dashboard/education",
    icon: BookOpen,
    color: "from-indigo-500 to-cyan-500",
    border: "hover:border-indigo-500/40",
    stats: "34.2 GB Kiwix Packs · Live Quizzes",
    desc: "Preloaded Class 10–12 STEM modules, computer networking manuals, and interactive offline mastery quizzes.",
  },
];

const ARCHITECTURE_STEPS = [
  {
    step: "01",
    title: "Raspberry Pi 5 Wi-Fi AP",
    tech: "hostapd · IEEE 802.11ac",
    detail:
      "Broadcasts open local SSID (ResQBox-Emergency-5G) powered by a 12V solar LiFePO4 UPS.",
    icon: Wifi,
  },
  {
    step: "02",
    title: "Captive DNS & DHCP",
    tech: "dnsmasq · 192.168.4.1",
    detail:
      "Assigns instant local IPs and routes citizen browsers directly to the portal with zero ISP.",
    icon: Server,
  },
  {
    step: "03",
    title: "Edge Web & .ZIM Vault",
    tech: "Next.js · Local JSON/SQLite",
    detail:
      "Serves 74.6 GB of compressed survival, medical, crop, and STEM packs in <15ms LAN latency.",
    icon: HardDrive,
  },
];

export default function HomePage() {
  const [telemetry, setTelemetry] = useState<NodeTelemetry | null>(null);

  useEffect(() => {
    fetch("/api/telemetry")
      .then((r) => r.json())
      .then((d: { telemetry: NodeTelemetry }) => setTelemetry(d.telemetry))
      .catch(() => {});
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface-950 mesh-bg grid-pattern text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-surface-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-slate-950 shadow-lg shadow-cyan-500/25">
              <Radio className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white">
                ResQBox <span className="text-cyan-400">OS</span>
              </span>
              <p className="font-mono text-[10px] text-slate-400">
                DISASTER-READY OFFLINE INTRANET
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 md:inline-flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Node Active · {telemetry?.connectedClients ?? 64} Devices
            </span>
            <Link
              href="/login"
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 px-4 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
            >
              Open Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300">
              <Zap className="h-3.5 w-3.5" />
              Raspberry Pi 5 Portable Local Information Server
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Lifesaving Knowledge.{" "}
              <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                Zero Internet Needed.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              When floods, cyclones, or blackouts sever cellular towers and fiber
              links, citizens connect to the{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-sm text-cyan-300">
                ResQBox-Emergency-5G
              </code>{" "}
              Wi-Fi hotspot to access preloaded emergency SOPs, medical triage,
              agricultural advisories, and offline education.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:scale-[1.02] hover:brightness-110"
              >
                Launch Command Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/emergency"
                className="inline-flex items-center gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-5 py-3.5 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
              >
                <Siren className="h-4 w-4" />
                Broadcast / Log SOS
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <Lock className="h-4 w-4 text-cyan-300" />
                Responder Portal
              </Link>
            </div>
          </div>

          {/* Live Node Status Card */}
          <div className="lg:col-span-5">
            <div className="glass-panel relative rounded-3xl p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {telemetry?.nodeId ?? "RESQ-PI5-WARD04"}
                    </p>
                    <p className="font-mono text-[11px] text-emerald-400">
                      ● {telemetry?.internetStatus ?? "OFFLINE (LOCAL MESH)"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-300">
                  192.168.4.1
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
                  <p className="text-xs text-slate-400">Connected Citizens</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-white">
                    {telemetry?.connectedClients ?? 64}
                  </p>
                  <p className="mt-0.5 text-[11px] text-cyan-300">
                    Wi-Fi 5GHz Local AP
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
                  <p className="text-xs text-slate-400">Solar UPS Reserve</p>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-2xl font-bold text-emerald-300">
                    {telemetry?.solarBatteryPct ?? 86}%
                    <BatteryCharging className="h-5 w-5" />
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    +{telemetry?.solarInputWatts ?? 36}W MPPT Input
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
                  <p className="text-xs text-slate-400">Offline Vault</p>
                  <p className="mt-1 font-mono text-xl font-bold text-white">
                    {telemetry?.storageUsedGb ?? 74.6}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      / {telemetry?.storageTotalGb ?? 128} GB
                    </span>
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-3.5">
                  <p className="text-xs text-slate-400">Node CPU Temp</p>
                  <p className="mt-1 font-mono text-xl font-bold text-amber-300">
                    {telemetry?.cpuTempC ?? 48.9}°C
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                <span className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  All 4 Offline Knowledge Packs Verified
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  &lt;12ms LAN
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              Preloaded Offline Suites
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Four Mission-Critical Knowledge Pillars
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Click any module to explore interactive tools &amp; local manuals
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => {
            const Icon = p.icon;
            return (
              <Link
                key={p.title}
                href={p.href}
                className={`glass-card glass-card-hover group flex flex-col justify-between rounded-3xl p-6 ${p.border}`}
              >
                <div>
                  <div
                    className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${p.color} text-white shadow-lg`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{p.title}</h3>
                  <p className="mt-1 font-mono text-[11px] text-cyan-300">
                    {p.stats}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    {p.desc}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 transition group-hover:translate-x-1">
                  Open Module <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Architecture Strip for Viva Demo */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-300">
              System Architecture
            </p>
            <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
              How the Raspberry Pi Offline Intranet Works
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {ARCHITECTURE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-white/10 bg-slate-900/65 p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-cyan-400">
                      STEP {item.step}
                    </span>
                    <Icon className="h-4 w-4 text-slate-400" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-emerald-300">
                    {item.tech}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
