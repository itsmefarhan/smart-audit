"use client";

import { useAuditStore } from "@/store/useAuditStore";
import { DollarSign, ShieldAlert, CheckCircle, FileText, ArrowUpRight } from "lucide-react";

export default function DashboardOverview() {
  const history = useAuditStore((state) => state.history);
  const setActiveTab = useAuditStore((state) => state.setActiveTab);

  // 1. Calculate Aggregate Analytics Metrics on the Fly
  const totalSpend = history.reduce((sum, item) => sum + (item.invoice_data?.total || 0), 0);
  const totalFlags = history.reduce((sum, item) => sum + (item.audit_results?.flags?.length || 0), 0);
  const complianceRate = history.length 
    ? Math.round((history.filter(item => item.audit_results?.compliant).length / history.length) * 100) 
    : 100;

  return (
    <div className="space-y-8">
      
      {/* METRIC TOP CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card: Total Volume Spend */}
        <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Total Processed Vol.</p>
            <h3 className="text-2xl font-bold text-white font-mono">${totalSpend.toFixed(2)}</h3>
          </div>
          <div className="h-12 w-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Card: System Health Cap */}
        <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Compliance Pass Rate</p>
            <h3 className="text-2xl font-bold text-white font-mono">{complianceRate}%</h3>
          </div>
          <div className={`h-12 w-12 rounded-lg flex items-center justify-center border ${
            complianceRate >= 80 
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
              : "bg-amber-500/10 border-amber-500/20 text-amber-400"
          }`}>
            <CheckCircle className="h-5 w-5" />
          </div>
        </div>

        {/* Card: Active Policy Violations */}
        <div className="border border-slate-800 bg-slate-900/50 rounded-xl p-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Violations Triggered</p>
            <h3 className="text-2xl font-bold text-white font-mono">{totalFlags}</h3>
          </div>
          <div className={`h-12 w-12 rounded-lg flex items-center justify-center border ${
            totalFlags > 0 
              ? "bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse" 
              : "bg-slate-950 border-slate-800 text-slate-500"
          }`}>
            <ShieldAlert className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* HISTORICAL LEDGER REPOSITORY */}
      <div className="border border-slate-800 bg-slate-900 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-white font-semibold text-lg">Audit Log Repository</h3>
            <p className="text-xs text-slate-400">Historical trace ledger tracking automated LangGraph audit compliance statuses.</p>
          </div>
          {history.length === 0 && (
            <button 
              onClick={() => setActiveTab("auditor")}
              className="text-xs flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg transition-colors font-medium"
            >
              Run First Audit <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="text-center p-12 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
            <FileText className="h-8 w-8 text-slate-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">No operations records found inside active runtime stack memory.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300 border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium bg-slate-950/40">
                  <th className="p-4 rounded-l-lg">Target Document</th>
                  <th className="p-4">Vendor Entity</th>
                  <th className="p-4">Total Charge</th>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4 rounded-r-lg text-right">System Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-950/20 transition-colors group">
                    <td className="p-4 font-medium text-slate-200 flex items-center gap-2 max-w-[200px] truncate">
                      <FileText className="h-3.5 w-3.5 text-slate-500 group-hover:text-emerald-400 transition-colors shrink-0" />
                      {record.fileName}
                    </td>
                    <td className="p-4 text-slate-400">{record.invoice_data?.vendor || "Parsing Error"}</td>
                    <td className="p-4 font-mono font-medium">${(record.invoice_data?.total || 0).toFixed(2)}</td>
                    <td className="p-4 text-slate-500">{record.timestamp}</td>
                    <td className="p-4 text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-bold border uppercase tracking-wide ${
                        record.audit_results?.compliant
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                      }`}>
                        {record.audit_results?.compliant ? "Pass" : "Failed"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
    </div>
  );
}