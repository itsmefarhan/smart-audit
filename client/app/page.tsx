"use client";

import Sidebar from "@/app/components/Sidebar";
import AuditTerminal from "@/app/components/AuditTerminal";
import { useAuditStore } from "@/store/useAuditStore";
import DashboardOverview from "./components/DashboardOverview";
import PolicyPanel from "./components/PolicyPanel";

export default function Home() {
  const activeTab = useAuditStore((state) => state.activeTab);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar Layout */}
      <Sidebar />

      {/* Main App Canvas Workspace */}
      <main className="flex-1 min-w-0 bg-slate-950 p-10 overflow-y-auto">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1">
            Core Portfolio System
          </p>
          <h2 className="text-3xl font-bold text-white tracking-tight">
            {activeTab === "overview" && "Dashboard Insights"}
            {activeTab === "auditor" && "Intelligent Audit Terminal"}
            {activeTab === "policy" && "Compliance Rules Setup"}
          </h2>
        </header>

        {/* Dynamic Panel Mount Point */}
        <div className="rounded-2xl border border-slate-800/60 bg-slate-900/20 p-6 min-h-[calc(100vh-12rem)] shadow-xl">
          {activeTab === "overview" && <DashboardOverview />}

          {/* Mount our new interactive terminal component here */}
          {activeTab === "auditor" && <AuditTerminal />}

          {activeTab === "policy" && <PolicyPanel />}
        </div>
      </main>
    </div>
  );
}