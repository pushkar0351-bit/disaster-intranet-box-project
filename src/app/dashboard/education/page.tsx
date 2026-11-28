"use client";

import React, { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { QUIZ_QUESTIONS } from "@/data/offlineCatalog";
import { OfflineResource } from "@/lib/types";
import { ResourceReaderModal } from "@/components/ResourceReaderModal";

export default function EducationPage() {
  const [guides, setGuides] = useState<OfflineResource[]>([]);
  const [selectedGuide, setSelectedGuide] = useState<OfflineResource | null>(
    null
  );

  // Interactive Quiz State
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/resources?category=education", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { resources: OfflineResource[] }) => setGuides(d.resources))
      .catch(() => {});
  }, []);

  const score = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (answers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
          <BookOpen className="h-3.5 w-3.5" /> Offline Kiwix &amp; STEM Vault
        </span>
        <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
          Educational Resources &amp; Mastery Quizzes
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-300">
          Keep students learning during prolonged school &amp; internet
          closures with preloaded NCERT/Kiwix packs and self-grading quizzes.
        </p>
      </div>

      {/* Education Modules */}
      <div className="grid gap-4 md:grid-cols-3">
        {guides.map((g) => (
          <div
            key={g.id}
            className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 font-semibold text-indigo-300">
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
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 py-2.5 text-xs font-bold text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <BookOpenCheck className="h-4 w-4" />
              Open Study Module
            </button>
          </div>
        ))}
      </div>

      {/* Interactive Offline Quiz */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Sparkles className="h-5 w-5 text-cyan-300" />
              Interactive Offline Mastery Quiz
            </h2>
            <p className="text-xs text-slate-400">
              Test STEM, Raspberry Pi networking, and disaster readiness locally.
            </p>
          </div>

          {submitted && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-200">
                <Award className="h-4 w-4 text-emerald-400" />
                Score: {score} / {QUIZ_QUESTIONS.length}
              </span>
              <button
                onClick={resetQuiz}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {QUIZ_QUESTIONS.map((q, qIdx) => {
            const picked = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-white/10 bg-slate-900/70 p-4"
              >
                <p className="text-xs font-bold text-cyan-300">
                  QUESTION {qIdx + 1}
                </p>
                <p className="mt-1 text-sm font-semibold text-white">
                  {q.question}
                </p>

                <div className="mt-3 space-y-2">
                  {q.options.map((opt, idx) => {
                    const isPicked = picked === idx;
                    const isCorrect = idx === q.correctIndex;
                    let cls =
                      "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10";
                    if (submitted) {
                      if (isCorrect) {
                        cls =
                          "border-emerald-500/50 bg-emerald-500/15 text-emerald-200";
                      } else if (isPicked && !isCorrect) {
                        cls = "border-rose-500/50 bg-rose-500/15 text-rose-200";
                      }
                    } else if (isPicked) {
                      cls = "border-cyan-400/60 bg-cyan-500/15 text-white";
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        )}
                        {submitted && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p className="mt-3 rounded-xl bg-slate-950/70 p-2.5 text-[11px] leading-relaxed text-slate-300">
                    <strong className="text-cyan-300">Explanation:</strong>{" "}
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="mt-5 flex justify-end">
            <button
              onClick={() => setSubmitted(true)}
              disabled={Object.keys(answers).length < QUIZ_QUESTIONS.length}
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:brightness-110 disabled:opacity-50"
            >
              Submit &amp; Grade Offline Quiz (
              {Object.keys(answers).length}/{QUIZ_QUESTIONS.length})
            </button>
          </div>
        )}
      </div>

      <ResourceReaderModal
        resource={selectedGuide}
        onClose={() => setSelectedGuide(null)}
      />
    </div>
  );
}
