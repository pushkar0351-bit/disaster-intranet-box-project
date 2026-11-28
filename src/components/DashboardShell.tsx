"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  BookOpen,
  Cpu,
  HeartPulse,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Radio,
  Search,
  Siren,
  Sprout,
  Thermometer,
  Wifi,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { AlertBroadcast, NodeTelemetry, OfflineResource } from "@/lib/types";
import { ResourceReaderModal } from "@/components/ResourceReaderModal";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Command Overview",
    icon: LayoutDashboard,
    badge: "Live",
  },
  {
    href: "/dashboard/emergency",
    label: "Emergency & SOS",
    icon: Siren,
    badge: "SOS",
  },
  {
    href: "/dashboard/healthcare",
    label: "Healthcare & First Aid",
    icon: HeartPulse,
  },
  {
    href: "/dashboard/agriculture",
    label: "Agricultural Advisory",
    icon: Sprout,
  },
  {
    href: "/dashboard/education",
    label: "Education & Quizzes",
    icon: BookOpen,
  },
  {
    href: "/dashboard/system",
    label: "Pi Node Telemetry",
    icon: Cpu,
  },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [telemetry, setTelemetry] = useState<NodeTelemetry | null>(null);
  const [alert, setAlert] = useState<AlertBroadcast | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<OfflineResource[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [selectedResource, setSelectedResource] =
    useState<OfflineResource | null>(null);

  useEffect(() => {
    let active = true;
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/telemetry", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          telemetry: NodeTelemetry;
          alert: AlertBroadcast;
        };
        if (active) {
          setTelemetry(data.telemetry);
          setAlert(data.alert);
        }
      } catch {
        // Ignore transient poll errors
      }
    };
    void fetchStatus();
    const id = setInterval(fetchStatus, 8000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [pathname]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/resources?q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { resources: OfflineResource[] };
          setSearchResults(data.resources.slice(0, 6));
        }
      } catch {
        setSearchResults([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const openResource = async (resItem: OfflineResource) => {
    setSelectedResource(resItem);
    setSearchFocused(false);
    try {
      await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: resItem.id }),
      });
    } catch {
      // Non-blocking view metric
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        {/* Brand */}
        <Link
          href="/"
          className="mb-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 p-3 transition hover:border-cyan-500/35"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 text-slate-950 shadow-lg shadow-cyan-500/20">
            <Radio className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-slate-950 bg-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-white">
              ResQBox <span className="text-cyan-400">OS</span>
            </p>
            <p className="font-mono text-[10px] text-slate-400">
              PI5 · 192.168.4.1
            </p>
          </div>
        </Link>

        {/* Nav Links */}
        <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Offline Modules
        </p>
        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-cyan-500/20 via-teal-500/15 to-transparent text-white border border-cyan-400/30 shadow-sm"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100 border border-transparent"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition ${
                      active
                        ? "text-cyan-300"
                        : "text-slate-500 group-hover:text-cyan-300"
                    }`}
                  />
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      item.badge === "SOS"
                        ? "bg-rose-500/20 text-rose-300"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Live Pi Hardware Mini Card */}
      <div className="mt-6 space-y-3">
        <div className="glass-card rounded-2xl p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Node Online
            </span>
            <span className="font-mono text-[10px] text-slate-400">
              {telemetry?.ecoMode ? "ECO MODE" : "FULL MESH"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-slate-900/70 p-2">
              <p className="flex items-center gap-1 text-[10px] text-slate-400">
                <Wifi className="h-3 w-3 text-cyan-400" /> Clients
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-white">
                {telemetry?.connectedClients ?? 64}
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/70 p-2">
              <p className="flex items-center gap-1 text-[10px] text-slate-400">
                <BatteryCharging className="h-3 w-3 text-emerald-400" /> Solar
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-white">
                {telemetry?.solarBatteryPct ?? 86}%
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/70 p-2">
              <p className="flex items-center gap-1 text-[10px] text-slate-400">
                <Thermometer className="h-3 w-3 text-amber-400" /> Pi Temp
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-white">
                {telemetry?.cpuTempC ?? 48.5}°C
              </p>
            </div>
            <div className="rounded-xl bg-slate-900/70 p-2">
              <p className="flex items-center gap-1 text-[10px] text-slate-400">
                <Activity className="h-3 w-3 text-indigo-400" /> Req/m
              </p>
              <p className="mt-0.5 font-mono text-sm font-bold text-white">
                {telemetry?.requestsPerMin ?? 195}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-950 mesh-bg grid-pattern text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-surface-900/95 backdrop-blur-xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
        {SidebarContent}
      </aside>

      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-surface-900/75 backdrop-blur-xl lg:block">
        {SidebarContent}
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-72">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 border-b border-white/10 bg-surface-950/80 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex flex-1 items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>

              {/* Global Offline Search */}
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search offline SOPs, first aid, crop guides, STEM..."
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-2 pl-10 pr-4 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20"
                />
                {searchFocused && searchQuery.trim() && (
                  <div className="glass-panel absolute left-0 right-0 top-11 z-40 max-h-80 overflow-y-auto rounded-2xl p-2">
                    {searchResults.length === 0 ? (
                      <p className="px-3 py-4 text-center text-xs text-slate-400">
                        No offline packs matched &ldquo;{searchQuery}&rdquo;.
                      </p>
                    ) : (
                      searchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={() => void openResource(item)}
                          className="flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/10"
                        >
                          <div>
                            <p className="text-xs font-semibold text-white">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">
                              {item.category.toUpperCase()} · {item.subcategory}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-md bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                            {item.fileSize}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Status & User Controls */}
            <div className="flex items-center gap-2.5">
              <div className="hidden items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Zero-Internet Local Mesh
              </div>

              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden text-right sm:block">
                    <p className="text-xs font-semibold text-white">
                      {user.name}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-cyan-300">
                      {user.role} · {user.sector.split(" ")[0]} {user.sector.split(" ")[1]}
                    </p>
                  </div>
                  <button
                    onClick={() => void handleLogout()}
                    title="Sign Out"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-rose-500/40 hover:bg-rose-500/15 hover:text-rose-200"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:brightness-110"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Link>
              )}
            </div>
          </div>

          {/* Live Emergency Broadcast Strip */}
          {alert?.active && !alertDismissed && (
            <div
              className={`flex items-center justify-between gap-3 border-t px-4 py-2 text-xs sm:px-6 ${
                alert.severity === "critical"
                  ? "border-rose-500/40 bg-rose-500/15 text-rose-100"
                  : alert.severity === "warning"
                  ? "border-amber-500/40 bg-amber-500/15 text-amber-100"
                  : "border-cyan-500/40 bg-cyan-500/15 text-cyan-100"
              }`}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <AlertTriangle className="h-4 w-4 shrink-0 animate-pulse" />
                <p className="truncate sm:whitespace-normal">
                  <strong className="mr-1.5 font-bold uppercase tracking-wide">
                    {alert.title}:
                  </strong>
                  {alert.message}
                </p>
              </div>
              <button
                onClick={() => setAlertDismissed(true)}
                className="shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold opacity-80 hover:bg-white/10 hover:opacity-100"
              >
                Dismiss
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <ResourceReaderModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
      />
    </div>
  );
}
