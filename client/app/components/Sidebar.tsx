"use client";

import { useAuditStore, ActiveTab } from "@/store/useAuditStore";
import { LayoutDashboard, FileSpreadsheet, ShieldAlert, Terminal } from "lucide-react";

export default function Sidebar() {
  const { activeTab, setActiveTab } = useAuditStore();

  const navigationItems = [
    { id: "overview" as ActiveTab, label: "Overview", icon: LayoutDashboard },
    { id: "auditor" as ActiveTab, label: "Audit Terminal", icon: Terminal },
    { id: "policy" as ActiveTab, label: "Expense Policies", icon: ShieldAlert },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900 p-6 flex flex-col justify-between h-screen sticky top-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <FileSpreadsheet className="h-4 w-4 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide uppercase text-white">SmartAudit</h1>
            <p className="text-[11px] text-slate-400">v1.0.0 — Dev Ready</p>
          </div>
        </div>

        {/* Navigation Map */}
        <nav className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-emerald-400" : "text-slate-400"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Profile/System Footprint Summary */}
      <div className="border-t border-slate-800/80 pt-4 px-2">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-300">
            FE
          </div>
          <div>
            <p className="text-xs font-medium text-slate-200">Full-Stack Stack</p>
            <p className="text-[10px] text-emerald-400 font-mono">Groq / LangGraph Connected</p>
          </div>
        </div>
      </div>
    </aside>
  );
}