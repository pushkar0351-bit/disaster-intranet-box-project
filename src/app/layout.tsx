import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "ResQBox — Disaster-Ready Offline Intranet in a Box",
  description:
    "Portable Raspberry Pi local information server providing offline emergency, healthcare, agricultural, and educational resources during connectivity blackouts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface-950 text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
