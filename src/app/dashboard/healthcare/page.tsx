"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpenCheck,
  HeartPulse,
  Minus,
  Plus,
  Snowflake,
  Stethoscope,
} from "lucide-react";
import { MedicalSupply, OfflineResource } from "@/lib/types";
import { ResourceReaderModal } from "@/components/ResourceReaderModal";

const TRIAGE_SCENARIOS = [
  {
    id: "bleeding",
    label: "Severe Bleeding / Limb Trauma",
    urgency: "IMMEDIATE (RED)",
    action:
      "Apply continuous direct pressure with sterile gauze for 10+ minutes. If limb hemorrhage persists, place tourniquet 5–7 cm above wound and log Medical SOS immediately.",
  },
  {
    id: "dehydration",
    label: "Acute Diarrhea / Dehydration",
    urgency: "URGENT (ORANGE)",
    action:
      "Administer WHO ORS (or 1L boiled cooled water + 6 tsp sugar + 1/2 tsp salt) in small sips every 5 minutes. Watch for sunken eyes or lethargy.",
  },
  {
    id: "snakebite",
    label: "Suspected Snakebite",
    urgency: "IMMEDIATE (RED)",
    action:
      "Keep patient still and calm. Splint limb below heart level. Do NOT cut, suck, or apply ice. Transport to Sector Medical Tent for polyvalent anti-venom.",
  },
  {
    id: "fever",
    label: "Post-Flood Fever & Chills",
    urgency: "PRIORITY (YELLOW)",
    action:
      "Ensure boiled/chlorinated water intake, sponge forehead with tepid water, monitor temperature every 4 hours, and screen for leptospirosis/malaria at medical tent.",
  },
];

export default function HealthcarePage() {
  const [supplies, setSupplies] = useState<MedicalSupply[]>([]);
  const [guides, setGuides] = useState<OfflineResource[]>([]);
  const [selectedTriage, setSelectedTriage] = useState(TRIAGE_SCENARIOS[0]);
  const [selectedGuide, setSelectedGuide] = useState<OfflineResource | null>(
    null
  );

  useEffect(() => {
    Promise.all([
      fetch("/api/operations", { cache: "no-store" }),
      fetch("/api/resources?category=healthcare", { cache: "no-store" }),
    ])
      .then(async ([opsRes, resRes]) => {
        if (opsRes.ok) {
          const d = (await opsRes.json()) as {
            medicalSupplies: MedicalSupply[];
          };
          setSupplies(d.medicalSupplies);
        }
        if (resRes.ok) {
          const d = (await resRes.json()) as { resources: OfflineResource[] };
          setGuides(d.resources);
        }
      })
      .catch(() => {});
  }, []);

  const handleStockDelta = async (id: string, delta: number) => {
    const res = await fetch("/api/operations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "medical", id, delta }),
    });
    if (res.ok) {
      const d = (await res.json()) as { medicalSupply: MedicalSupply };
      setSupplies((prev) =>
        prev.map((m) => (m.id === id ? d.medicalSupply : m))
      );
    }
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          <HeartPulse className="h-3.5 w-3.5" /> Offline Field Medicine
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
          Healthcare, First Aid &amp; Camp Inventory
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Rapid offline triage decision support, WHO trauma manuals, and live
          medical camp stock tracking.
        </p>
      </div>

      {/* Symptom Triage + Medical Stock */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Stethoscope className="h-5 w-5 text-emerald-400" />
            Offline Rapid Triage Assistant
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Select observed condition for immediate field stabilization guidance.
          </p>

          <div className="mt-4 grid gap-2">
            {TRIAGE_SCENARIOS.map((item) => {
              const active = selectedTriage.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSelectedTriage(item)}
                  className={`rounded-xl border px-4 py-3 text-left text-xs font-semibold transition ${
                    active
                      ? "border-emerald-400/50 bg-emerald-500/15 text-white"
                      : "border-white/10 bg-slate-900/60 text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4">
            <span className="inline-block rounded-full bg-rose-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-300">
              TRIAGE: {selectedTriage.urgency}
            </span>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
              {selectedTriage.action}
            </p>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Medical Tent Supply &amp; Cold-Chain Stock
              </h2>
              <p className="text-xs text-slate-400">
                Real-time local inventory updated by ward paramedics
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {supplies.map((item) => {
              const low = item.quantity <= item.minThreshold;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/65 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-white">
                        {item.name}
                      </p>
                      {item.coldChain && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                          <Snowflake className="h-3 w-3" /> 2–8°C Cold Chain
                        </span>
                      )}
                      {low && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          <AlertCircle className="h-3 w-3" /> Near Threshold
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {item.category} · Minimum safe stock: {item.minThreshold}{" "}
                      {item.unit}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-extrabold text-white">
                      {item.quantity}{" "}
                      <span className="text-xs font-normal text-slate-400">
                        {item.unit}
                      </span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => void handleStockDelta(item.id, -5)}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                        title="Dispense 5"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => void handleStockDelta(item.id, 5)}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-200 hover:bg-white/10"
                        title="Restock 5"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Healthcare Offline Guides */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-white">
          Preloaded WHO &amp; Field Medical Manuals
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {guides.map((g) => (
            <div
              key={g.id}
              className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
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
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/20"
              >
                <BookOpenCheck className="h-4 w-4" />
                Read Medical Guide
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
