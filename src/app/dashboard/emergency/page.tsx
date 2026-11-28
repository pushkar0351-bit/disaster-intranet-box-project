"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpenCheck,
  CheckCircle2,
  Droplets,
  MapPin,
  Minus,
  PhoneCall,
  Plus,
  Send,
  ShieldAlert,
  Siren,
  Users,
} from "lucide-react";
import { OfflineResource, ShelterZone, SosRequest } from "@/lib/types";
import { ResourceReaderModal } from "@/components/ResourceReaderModal";

const EMERGENCY_CONTACTS = [
  { label: "Local Mesh Relay Desk", number: "Ext. 100 · Ward Node" },
  { label: "Disaster Control Room", number: "1077 / 112 (Offline VoIP)" },
  { label: "Flood Rescue Boat Squad", number: "VHF Ch. 16 · 156.8 MHz" },
  { label: "Sector Medical Triage", number: "Ext. 204 · Hall A Tent" },
];

export default function EmergencyPage() {
  const [sosList, setSosList] = useState<SosRequest[]>([]);
  const [shelters, setShelters] = useState<ShelterZone[]>([]);
  const [guides, setGuides] = useState<OfflineResource[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedGuide, setSelectedGuide] = useState<OfflineResource | null>(
    null
  );

  // SOS Form state
  const [citizenName, setCitizenName] = useState("");
  const [sector, setSector] = useState("Sector 4 (Riverbank)");
  const [category, setCategory] =
    useState<SosRequest["category"]>("Rescue");
  const [severity, setSeverity] =
    useState<SosRequest["severity"]>("Critical");
  const [peopleCount, setPeopleCount] = useState(2);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    const [sosRes, opsRes, resRes] = await Promise.all([
      fetch("/api/sos", { cache: "no-store" }),
      fetch("/api/operations", { cache: "no-store" }),
      fetch("/api/resources?category=emergency", { cache: "no-store" }),
    ]);
    if (sosRes.ok) {
      const d = (await sosRes.json()) as { sosRequests: SosRequest[] };
      setSosList(d.sosRequests);
    }
    if (opsRes.ok) {
      const d = (await opsRes.json()) as { shelters: ShelterZone[] };
      setShelters(d.shelters);
    }
    if (resRes.ok) {
      const d = (await resRes.json()) as { resources: OfflineResource[] };
      setGuides(d.resources);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSubmitSos = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          citizenName,
          sector,
          category,
          severity,
          peopleCount,
          description,
        }),
      });
      if (res.ok) {
        const d = (await res.json()) as { sosRequest: SosRequest };
        setSosList((prev) => [d.sosRequest, ...prev]);
        setCitizenName("");
        setDescription("");
        setFeedback(`Ticket ${d.sosRequest.id} logged to local Raspberry Pi queue!`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    id: string,
    status: SosRequest["status"]
  ) => {
    const res = await fetch("/api/sos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const d = (await res.json()) as { sosRequest: SosRequest };
      setSosList((prev) =>
        prev.map((item) => (item.id === id ? d.sosRequest : item))
      );
    }
  };

  const handleShelterDelta = async (id: string, delta: number) => {
    const res = await fetch("/api/operations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "shelter", id, delta }),
    });
    if (res.ok) {
      const d = (await res.json()) as { shelter: ShelterZone };
      setShelters((prev) =>
        prev.map((s) => (s.id === id ? d.shelter : s))
      );
    }
  };

  const filteredSos =
    statusFilter === "All"
      ? sosList
      : sosList.filter((s) => s.status === statusFilter);

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-300">
            <Siren className="h-3.5 w-3.5" /> Offline Emergency Dispatch
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            Emergency Response &amp; SOS Beacon
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Log local distress requests, coordinate ward shelters, and consult
            verified disaster survival SOPs without internet.
          </p>
        </div>
      </div>

      {/* SOS Form + Triage Queue */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmitSos}
          className="glass-panel rounded-3xl p-6 lg:col-span-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
            Submit Local SOS Request
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Stored immediately on the Raspberry Pi node for ward rescue teams.
          </p>

          {feedback && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {feedback}
            </div>
          )}

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Citizen / Reporter Name
              </label>
              <input
                type="text"
                required
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
                placeholder="e.g., Suresh Nair"
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-400/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Sector
                </label>
                <select
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-xs text-white outline-none"
                >
                  <option>Sector 1 (North Ridge)</option>
                  <option>Sector 2 (Market Square)</option>
                  <option>Sector 3 (Agro Belt)</option>
                  <option>Sector 4 (Riverbank)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as SosRequest["category"])
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-xs text-white outline-none"
                >
                  <option value="Rescue">Rescue</option>
                  <option value="Medical">Medical</option>
                  <option value="Food & Water">Food &amp; Water</option>
                  <option value="Power / Comms">Power / Comms</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Severity
                </label>
                <select
                  value={severity}
                  onChange={(e) =>
                    setSeverity(e.target.value as SosRequest["severity"])
                  }
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-xs text-white outline-none"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Moderate">Moderate</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  People Affected
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={peopleCount}
                  onChange={(e) => setPeopleCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Location Landmark &amp; Situation
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe exact landmark, water depth, or medical urgency..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-400/70"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition hover:brightness-110 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Transmitting to Node..." : "Broadcast Local SOS"}
            </button>
          </div>
        </form>

        {/* Triage Queue */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">
              Live Incident Queue ({filteredSos.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {["All", "Open", "Dispatched", "Resolved"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    statusFilter === tab
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[430px] space-y-3 overflow-y-auto pr-1">
            {filteredSos.map((sos) => (
              <div
                key={sos.id}
                className="rounded-2xl border border-white/10 bg-slate-900/65 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {sos.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        sos.severity === "Critical"
                          ? "bg-rose-500/20 text-rose-300"
                          : sos.severity === "High"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-sky-500/20 text-sky-300"
                      }`}
                    >
                      {sos.severity} · {sos.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Users className="h-3 w-3" /> {sos.peopleCount}
                    </span>
                  </div>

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

                <p className="mt-2 text-sm font-semibold text-white">
                  {sos.citizenName}{" "}
                  <span className="font-normal text-xs text-slate-400">
                    ({sos.sector})
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {sos.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2.5">
                  <span className="font-mono text-[10px] text-slate-500">
                    Logged{" "}
                    {new Date(sos.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  <div className="flex gap-2">
                    {sos.status === "Open" && (
                      <button
                        onClick={() =>
                          void handleStatusChange(sos.id, "Dispatched")
                        }
                        className="rounded-lg bg-cyan-500/20 px-3 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/30"
                      >
                        Dispatch Team
                      </button>
                    )}
                    {sos.status !== "Resolved" && (
                      <button
                        onClick={() =>
                          void handleStatusChange(sos.id, "Resolved")
                        }
                        className="rounded-lg bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/30"
                      >
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ward Shelters + Radio Directory */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-8">
          <h2 className="mb-4 text-base font-bold text-white">
            Designated Relief Shelters &amp; Live Occupancy
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {shelters.map((s) => {
              const pct = Math.round((s.occupied / s.capacity) * 100);
              return (
                <div
                  key={s.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/65 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white">{s.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3 w-3 text-cyan-400" />
                        {s.sector}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        s.waterStatus === "Sufficient"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : s.waterStatus === "Low"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      <Droplets className="mr-1 inline h-3 w-3" />
                      {s.waterStatus}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-slate-400">Occupancy</span>
                      <span className="font-mono font-bold text-white">
                        {s.occupied} / {s.capacity} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct > 85
                            ? "bg-rose-500"
                            : pct > 65
                            ? "bg-amber-400"
                            : "bg-emerald-400"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{s.powerBackup}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => void handleShelterDelta(s.id, -5)}
                        className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-200 hover:bg-white/10"
                        title="Check out 5"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => void handleShelterDelta(s.id, 5)}
                        className="rounded-md border border-white/10 bg-white/5 p-1 text-slate-200 hover:bg-white/10"
                        title="Check in 5"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-4">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
            <PhoneCall className="h-4 w-4 text-cyan-300" />
            Local Relay Channels
          </h2>
          <div className="space-y-2.5">
            {EMERGENCY_CONTACTS.map((c) => (
              <div
                key={c.label}
                className="rounded-xl border border-white/10 bg-slate-900/65 p-3"
              >
                <p className="text-xs font-semibold text-white">{c.label}</p>
                <p className="mt-0.5 font-mono text-xs text-cyan-300">
                  {c.number}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Emergency SOP Library */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-white">
          Preloaded Disaster SOP Manuals
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {guides.map((g) => (
            <div
              key={g.id}
              className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-semibold text-rose-300">
                    {g.subcategory}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {g.fileSize}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white">{g.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {g.summary}
                </p>
              </div>
              <button
                onClick={() => setSelectedGuide(g)}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-2.5 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <BookOpenCheck className="h-4 w-4" />
                Open Offline Protocol
              </button>
            </div>
          ))}
        </div>
      </div>

      <ResourceReaderModal
        resource={selectedGuide}
        onClose={() => setSelectedGuide(null)}
      />
    </div>
  );
}
