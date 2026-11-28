"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Radio,
  Shield,
  ShieldAlert,
  UserCheck,
  UserPlus,
  Wifi,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PublicUser } from "@/lib/types";

interface AuthFormProps {
  mode: "login" | "register";
}

const SECTORS = [
  "Sector 1 (North Ridge)",
  "Sector 2 (Market Square)",
  "Sector 3 (Agro Belt)",
  "Sector 4 (Riverbank)",
];

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { setUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"citizen" | "responder">("citizen");
  const [sector, setSector] = useState(SECTORS[0]);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, role, sector };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        user?: PublicUser;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error || "Authentication failed.");
        return;
      }

      setUser(data.user);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Local node connection interrupted. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const quickFillDemo = async (preset: "responder" | "citizen") => {
    const demoEmail =
      preset === "responder"
        ? "responder@resqbox.local"
        : "citizen@resqbox.local";
    const demoPass = preset === "responder" ? "resq1234" : "citizen123";
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPass }),
      });
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (res.ok && data.user) {
        setUser(data.user);
        router.push("/dashboard");
        router.refresh();
      } else {
        setError(data.error || "Demo sign-in failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-surface-950 mesh-bg grid-pattern">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-10 lg:flex-row lg:items-center lg:gap-12 lg:px-8">
        {/* Left Showcase Panel */}
        <div className="mb-8 flex-1 lg:mb-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20"
          >
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Captive Local Node · 192.168.4.1
          </Link>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            ResQBox{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
              Offline Intranet
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            Zero-internet community resilience hub powered by Raspberry Pi 5.
            Connect over local Wi-Fi to access emergency SOPs, WHO first-aid
            guides, crop advisories, and offline STEM courses.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <Wifi className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Local Hotspot SSID</p>
                  <p className="font-mono text-sm font-semibold text-white">
                    ResQBox-Emergency-5G
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Edge Server</p>
                  <p className="font-mono text-sm font-semibold text-white">
                    Pi 5 · Solar UPS 86%
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs text-amber-200">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <p className="font-semibold text-amber-100">
                  Offline Authentication Note
                </p>
                <p className="mt-1 leading-relaxed text-amber-200/85">
                  All accounts and sessions are verified locally on the Raspberry
                  Pi node using scrypt hashing &amp; HMAC cookies — no external
                  cloud or internet access required.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Glass Auth Card */}
        <div className="w-full max-w-md flex-shrink-0">
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {mode === "login"
                    ? "Sign in to Local Node"
                    : "Register on ResQBox"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {mode === "login"
                    ? "Access responder dispatch & offline knowledge packs"
                    : "Create a local citizen or responder profile"}
                </p>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-teal-500/20 border border-cyan-500/30 text-cyan-300">
                {mode === "login" ? (
                  <Shield className="h-5 w-5" />
                ) : (
                  <UserPlus className="h-5 w-5" />
                )}
              </div>
            </div>

            {/* Mode Switch Tabs */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/10 bg-slate-900/70 p-1 text-xs font-semibold">
              <Link
                href="/login"
                className={`rounded-lg py-2 text-center transition ${
                  mode === "login"
                    ? "bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={`rounded-lg py-2 text-center transition ${
                  mode === "register"
                    ? "bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Register
              </Link>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Riya Kulkarni"
                    className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Node ID / Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="citizen@resqbox.local"
                    className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Role
                    </label>
                    <select
                      value={role}
                      onChange={(e) =>
                        setRole(e.target.value as "citizen" | "responder")
                      }
                      className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-xs text-white outline-none transition focus:border-cyan-400/70"
                    >
                      <option value="citizen">Citizen</option>
                      <option value="responder">Field Responder</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-300">
                      Assigned Sector
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
                      <select
                        value={sector}
                        onChange={(e) => setSector(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-slate-900/80 py-2.5 pl-8 pr-2 text-xs text-white outline-none transition focus:border-cyan-400/70"
                      >
                        {SECTORS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-400 to-emerald-400 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 disabled:opacity-60"
              >
                {submitting
                  ? "Authenticating..."
                  : mode === "login"
                  ? "Connect to Dashboard"
                  : "Create Offline Account"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {mode === "login" && (
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  1-Click Viva Demo Accounts
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void quickFillDemo("responder")}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Responder
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void quickFillDemo("citizen")}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Citizen
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
