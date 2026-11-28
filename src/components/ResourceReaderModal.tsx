"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  FileArchive,
  HardDrive,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";
import { OfflineResource } from "@/lib/types";

interface ResourceReaderModalProps {
  resource: OfflineResource | null;
  onClose: () => void;
}

const CATEGORY_BADGES: Record<
  OfflineResource["category"],
  { label: string; classes: string }
> = {
  emergency: {
    label: "Emergency & SOS",
    classes: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
  healthcare: {
    label: "Healthcare & First Aid",
    classes: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  agriculture: {
    label: "Agricultural Advisory",
    classes: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  education: {
    label: "Offline Education",
    classes: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
};

export function ResourceReaderModal({
  resource,
  onClose,
}: ResourceReaderModalProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [downloaded, setDownloaded] = useState(false);

  if (!resource) return null;

  const badge = CATEGORY_BADGES[resource.category];

  const handleDownloadOfflineCopy = () => {
    const textBody = [
      `RESQBOX OFFLINE PACK: ${resource.offlinePack}`,
      `TITLE: ${resource.title}`,
      `CATEGORY: ${resource.category.toUpperCase()} / ${resource.subcategory}`,
      `SUMMARY: ${resource.summary}`,
      "",
      "PROTOCOL STEPS:",
      ...resource.content.map((c, idx) => `${idx + 1}. ${c}`),
      "",
      ...(resource.checklist?.length
        ? [
            "FIELD CHECKLIST:",
            ...resource.checklist.map((item) => `[ ] ${item}`),
          ]
        : []),
    ].join("\n");

    const blob = new Blob([textBody], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${resource.id}-offline-guide.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6 md:p-8 animate-fadeInUp"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close guide"
          className="absolute right-4 top-4 rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 flex flex-wrap items-center gap-2 pr-10">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.classes}`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {badge.label}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
            {resource.subcategory}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] text-cyan-300">
            <HardDrive className="h-3 w-3" />
            {resource.fileSize}
          </span>
        </div>

        <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">
          {resource.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {resource.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-white/10 py-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <FileArchive className="h-3.5 w-3.5 text-cyan-400" />
            Archive: <strong className="font-mono text-slate-200">{resource.offlinePack}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-teal-400" />
            {resource.readTime}
          </span>
          <span className="text-emerald-400 font-medium">{resource.updatedAt}</span>
        </div>

        <div className="mt-6 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            Offline Field Guidance
          </h3>
          {resource.content.map((para, idx) => (
            <div
              key={idx}
              className="flex gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-sm leading-relaxed text-slate-200"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 font-mono text-xs font-bold text-cyan-300">
                {idx + 1}
              </span>
              <p>{para}</p>
            </div>
          ))}
        </div>

        {resource.checklist && resource.checklist.length > 0 && (
          <div className="mt-6">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Interactive Action Checklist
            </h3>
            <div className="space-y-2">
              {resource.checklist.map((item, idx) => {
                const isDone = !!checked[idx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))
                    }
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${
                      isDone
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                        : "border-white/10 bg-white/5 text-slate-200 hover:border-white/20"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        isDone ? "text-emerald-400" : "text-slate-500"
                      }`}
                    />
                    <span className={isDone ? "line-through opacity-80" : ""}>
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <Printer className="h-4 w-4" />
            Print Field Sheet
          </button>
          <button
            type="button"
            onClick={handleDownloadOfflineCopy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            <Download className="h-4 w-4" />
            {downloaded ? "Saved to Device!" : "Save Offline Copy (.txt)"}
          </button>
        </div>
      </div>
    </div>
  );
}
