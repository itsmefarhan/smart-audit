"use client";

import { useAuditStore } from "@/store/useAuditStore";
import { useState } from "react";
import { ShieldCheck, Plus, X, Save } from "lucide-react";

export default function PolicyPanel() {
  const { policySettings, updatePolicySettings } = useAuditStore();
  
  // Local states for form manipulation before submission
  const [maxAmount, setMaxAmount] = useState(policySettings.maxLineItemAmount.toString());
  const [requireTax, setRequireTax] = useState(policySettings.requireRegionalTax);
  const [keywords, setKeywords] = useState<string[]>(policySettings.prohibitedKeywords);
  const [newKeyword, setNewKeyword] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleAddKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim().toLowerCase())) {
      setKeywords([...keywords, newKeyword.trim().toLowerCase()]);
      setNewKeyword("");
    }
  };

  const handleRemoveKeyword = (target: string) => {
    setKeywords(keywords.filter((kw) => kw !== target));
  };

  const handleSaveChanges = () => {
    updatePolicySettings({
      maxLineItemAmount: parseFloat(maxAmount) || 0,
      requireRegionalTax: requireTax,
      prohibitedKeywords: keywords,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="border border-slate-800 bg-slate-900 rounded-xl p-6 space-y-6">
        
        {/* Row 1: Transactional Cost Threshold Cap */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            Maximum Allowed Line Item Cap ($)
          </label>
          <p className="text-xs text-slate-500">Flags items exceeding this single line item transaction value ceiling.</p>
          <input
            type="number"
            value={maxAmount}
            onChange={(e) => setMaxAmount(e.target.value)}
            className="w-full max-w-xs font-mono text-sm bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        {/* Row 2: Compliance Accounting Rules Toggle */}
        <div className="border-t border-slate-800/60 pt-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
              Enforce Regional Accounting Tax Validation
            </label>
            <p className="text-xs text-slate-500">Triggers an automatic system infraction flag if registered tax layers equal zero.</p>
          </div>
          <button
            onClick={() => setRequireTax(!requireTax)}
            className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 outline-none shrink-0 ${
              requireTax ? "bg-emerald-500" : "bg-slate-800"
            }`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-200 ${
              requireTax ? "translate-x-5" : "translate-x-0"
            }`} />
          </button>
        </div>

        {/* Row 3: Tag Input Manager for Restricted Line Items */}
        <div className="border-t border-slate-800/60 pt-6 space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
            Restricted / Prohibited Vendor Keywords
          </label>
          <p className="text-xs text-slate-500">Flags any line items containing corporate compliance violation terms.</p>
          
          <form onSubmit={handleAddKeyword} className="flex gap-2 max-w-md">
            <input
              type="text"
              placeholder="e.g. processing fee"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              className="flex-1 text-sm bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
            <button
              type="submit"
              className="bg-slate-950 hover:bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap gap-2 pt-2">
            {keywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] bg-slate-950 text-slate-300 px-2.5 py-1 rounded-md border border-slate-800/80 group"
              >
                {kw}
                <button
                  type="button"
                  onClick={() => handleRemoveKeyword(kw)}
                  className="text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Action Panel Button Trigger */}
        <div className="border-t border-slate-800/60 pt-6 flex items-center justify-between">
          <button
            onClick={handleSaveChanges}
            className="flex items-center gap-2 text-xs font-medium bg-emerald-500 hover:bg-emerald-600 text-slate-950 px-4 py-2.5 rounded-lg transition-colors shadow-lg shadow-emerald-500/5"
          >
            <Save className="h-4 w-4" /> Commit System Rules
          </button>

          {saveSuccess && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-500/5 border border-emerald-500/10 px-3 py-1.5 rounded-lg animate-fade-in">
              <ShieldCheck className="h-4 w-4" /> Runtime configurations updated successfully.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}