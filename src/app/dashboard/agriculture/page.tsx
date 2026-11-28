"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpenCheck,
  CloudRain,
  Leaf,
  Sprout,
  Sun,
  Tractor,
} from "lucide-react";
import { OfflineResource } from "@/lib/types";
import { ResourceReaderModal } from "@/components/ResourceReaderModal";

const CROP_PLANS: Record<
  string,
  Record<
    string,
    { recommendation: string; inputDose: string; seedBank: string }
  >
> = {
  "Paddy Rice": {
    "Flood / Waterlogged": {
      recommendation:
        "Open field bunds immediately to drain stagnant water within 48 hours. Wash mud off leaves and apply foliar 2% Urea + 1% KCl spray after water recedes.",
      inputDose: "2 kg Urea + 1 kg KCl per 100L water/acre",
      seedBank: "Sector 3 KVK Barn · Submergence-tolerant Swarna-Sub1",
    },
    "Salinity / Silt Crust": {
      recommendation:
        "Break surface silt crust with shallow harrowing once topsoil firms, then incorporate agricultural gypsum and flush with fresh canal/rainwater.",
      inputDose: "250 kg Gypsum/acre + 5 tons FYM compost",
      seedBank: "Sector 3 KVK Barn · Salt-tolerant CSR-36 reserve",
    },
    "Post-Storm Pest Surge": {
      recommendation:
        "Pause nitrogen fertilizer immediately to curb Bacterial Leaf Blight; deploy 5 pheromone traps/acre and spray 5% Neem Seed Kernel Extract.",
      inputDose: "5% NSKE organic spray (100L/acre)",
      seedBank: "Sector 3 Agro Hub · Shared battery sprayers available",
    },
  },
  "Millets / Pulses": {
    "Flood / Waterlogged": {
      recommendation:
        "Create raised ridges and furrow drainage channels immediately; pulses are highly sensitive to >24h root anoxia.",
      inputDose: "Trichoderma viride soil drench (2.5 kg/ha)",
      seedBank: "Sector 3 KVK Barn · Short-duration 75-day Moong",
    },
    "Salinity / Silt Crust": {
      recommendation:
        "Re-sow with hardy pearl millet or sorghum along ridge crests to avoid salt accumulation in furrow bottoms.",
      inputDose: "15 kg/ha Zinc Sulphate basal booster",
      seedBank: "Sector 3 KVK Barn · Bajra HHB-67 certified stock",
    },
    "Post-Storm Pest Surge": {
      recommendation:
        "Inspect pod borers early morning; dust wood ash or spray neem oil emulsion (3 ml/L) on underside of leaves.",
      inputDose: "300 ml Neem Oil + mild soap per 100L water",
      seedBank: "Sector 3 Agro Hub · IPM Trap Kit",
    },
  },
};

export default function AgriculturePage() {
  const [guides, setGuides] = useState<OfflineResource[]>([]);
  const [selectedGuide, setSelectedGuide] = useState<OfflineResource | null>(
    null
  );
  const [crop, setCrop] = useState<string>("Paddy Rice");
  const [condition, setCondition] = useState<string>("Flood / Waterlogged");

  useEffect(() => {
    fetch("/api/resources?category=agriculture", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { resources: OfflineResource[] }) => setGuides(d.resources))
      .catch(() => {});
  }, []);

  const plan = CROP_PLANS[crop][condition];

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
          <Sprout className="h-3.5 w-3.5" /> Rural &amp; Farm Resilience
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
          Offline Agricultural Advisory &amp; Crop Rescue
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Preloaded Krishi Vigyan Kendra (KVK) recovery protocols, pest IPM
          recipes, and livestock emergency guides.
        </p>
      </div>

      {/* Interactive Crop Rescue Planner */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Tractor className="h-5 w-5 text-amber-400" />
              Interactive Post-Disaster Crop Recovery Advisor
            </h2>
            <p className="text-xs text-slate-400">
              Select affected crop &amp; field condition for offline dosage &amp;
              seed-bank guidance.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Primary Crop Group
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {Object.keys(CROP_PLANS).map((c) => (
                <button
                  key={c}
                  onClick={() => setCrop(c)}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    crop === c
                      ? "border-amber-400/50 bg-amber-500/20 text-amber-100"
                      : "border-white/10 bg-slate-900/70 text-slate-300 hover:bg-white/5"
                  }`}
                >
                  <Leaf className="h-4 w-4 text-amber-300" />
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Field Hazard Condition
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {Object.keys(CROP_PLANS["Paddy Rice"]).map((cond) => (
                <button
                  key={cond}
                  onClick={() => setCondition(cond)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition ${
                    condition === cond
                      ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-100"
                      : "border-white/10 bg-slate-900/70 text-slate-300 hover:bg-white/5"
                  }`}
                >
                  {cond.includes("Flood") ? (
                    <CloudRain className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
                  ) : (
                    <Sun className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  )}
                  <span className="truncate">{cond}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-4 md:col-span-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Recommended Field Action
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              {plan.recommendation}
            </p>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Standard Input Ratio
              </p>
              <p className="mt-1 font-mono text-xs text-white">
                {plan.inputDose}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                Local Seed / Equipment Hub
              </p>
              <p className="mt-1 text-xs text-slate-200">{plan.seedBank}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Agricultural Offline Guides */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-white">
          Preloaded Agronomy &amp; Livestock Manuals
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {guides.map((g) => (
            <div
              key={g.id}
              className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-semibold text-amber-300">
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
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/20"
              >
                <BookOpenCheck className="h-4 w-4" />
                Open Agronomy Guide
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
