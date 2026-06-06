"use client";

import { useState, useRef } from "react";
import { useAuditStore } from "@/store/useAuditStore";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";

export default function AuditTerminal() {
  const {
    currentFile,
    setCurrentFile,
    isProcessing,
    setIsProcessing,
    extractedData,
    setExtractedData
  } = useAuditStore();

  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processAndUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processAndUploadFile(e.target.files[0]);
    }
  };

  // Find this method inside app/components/AuditTerminal.tsx
  const processAndUploadFile = async (file: File) => {
    setCurrentFile(file);
    setIsProcessing(true);
    setExtractedData(null);
    setErrorMessage(null);

    const { policySettings } = useAuditStore.getState();
    const formData = new FormData();
    formData.append("file", file);

    // 🔥 Append our dynamic rules parameters to the multi-part form package
    formData.append("max_amount", policySettings.maxLineItemAmount.toString());
    formData.append("require_tax", policySettings.requireRegionalTax.toString());
    formData.append("prohibited_keywords", JSON.stringify(policySettings.prohibitedKeywords));

    try {
      const response = await fetch("http://localhost:8000/api/audit", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to process the invoice audit pipeline.");
      }

      const backendPayload = await response.json();

      // 1. This keeps your active terminal panel populated
      setExtractedData(backendPayload);

      // 🔥 2. ADD THIS LOGIC HERE TO PUSH TO YOUR DASHBOARD HISTORY ARRAY:
      useAuditStore.getState().addRecord({
        id: Math.random().toString(36).substring(2, 9),
        fileName: file.name,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        invoice_data: backendPayload.invoice_data,
        audit_results: backendPayload.audit_results
      });

    } catch (err: any) {
      console.error("Transmission Error:", err);
      setErrorMessage(err.message || "An unexpected connection breakdown occurred.");
      setCurrentFile(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetTerminal = () => {
    setCurrentFile(null);
    setExtractedData(null);
    setErrorMessage(null);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 h-full items-stretch">

      {/* LEFT PANEL: Input Source Interface */}
      <div className="flex flex-col justify-between border border-slate-800 bg-slate-900 rounded-xl p-6">
        <div>
          <h3 className="text-white font-semibold text-lg mb-2">Invoice Source</h3>
          <p className="text-xs text-slate-400 mb-6">Upload an image or raw PDF format invoice to initiate automated compliance auditing.</p>

          {errorMessage && (
            <div className="mb-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center justify-between">
              <span><strong>Error:</strong> {errorMessage}</span>
              <button onClick={() => setErrorMessage(null)}><X className="h-4 w-4" /></button>
            </div>
          )}

          {!currentFile ? (
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center flex flex-col items-center justify-center cursor-pointer transition-all duration-200 min-h-[320px] ${dragActive
                ? "border-emerald-500 bg-emerald-500/5 shadow-lg shadow-emerald-500/5"
                : "border-slate-800 hover:border-slate-700 bg-slate-950/40"
                }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileChange}
              />
              <div className="p-4 rounded-full bg-slate-950 border border-slate-800 text-slate-400 mb-4 shadow-md">
                <UploadCloud className="h-6 w-6 stroke-[1.5]" />
              </div>
              <p className="text-sm font-medium text-slate-200 mb-1">
                Drag & drop your invoice here, or <span className="text-emerald-400">browse</span>
              </p>
              <p className="text-xs text-slate-500">Supports TXT, PDF, PNG, JPEG up to 10MB</p>
            </div>
          ) : (
            <div className="border border-slate-800 bg-slate-950/60 rounded-xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate max-w-[240px]">{currentFile.name}</p>
                  <p className="text-xs text-slate-500">{(currentFile.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>
              <button
                onClick={resetTerminal}
                className="text-xs font-medium text-slate-400 hover:text-rose-400 transition-colors px-3 py-1.5 rounded-lg hover:bg-slate-900 border border-transparent hover:border-slate-800"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 border-t border-slate-800 pt-4 flex items-center justify-between text-xs text-slate-400">
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${isProcessing ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`}></span>
            {isProcessing ? "Agent Running Pipeline..." : "Backend Operational Server Connected"}
          </span>
          <span className="font-mono text-slate-500">port: 8000</span>
        </div>
      </div>

      {/* RIGHT PANEL: Live Audit Telemetry Output */}
      <div className="border border-slate-800 bg-slate-900 rounded-xl p-6 flex flex-col min-h-[450px]">
        <h3 className="text-white font-semibold text-lg mb-4">Audit Output Logs</h3>

        {!isProcessing && !extractedData && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-800/80 rounded-xl bg-slate-950/20">
            <p className="text-sm text-slate-500 max-w-[280px]">
              No documents currently inside terminal cache. Transmit a file on the left to review automated agent outputs.
            </p>
          </div>
        )}

        {isProcessing && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <Loader2 className="h-8 w-8 text-emerald-400 animate-spin mb-4" />
            <p className="text-sm font-medium text-slate-200 mb-1">Invoking Stateful LangGraph Core...</p>
            <p className="text-xs text-slate-500 max-w-[260px]">
              Groq LPU executing inference layer nodes and structuring extracted parameters.
            </p>
          </div>
        )}

        {!isProcessing && extractedData && (
          <div className="flex-1 flex flex-col justify-between space-y-6">

            {/* Conditional Banner styling parsing our strict JSON output payload */}
            <div className={`p-4 rounded-xl border flex items-start gap-3 ${extractedData.audit_results.compliant
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-rose-500/10 border-rose-500/20 text-rose-400"
              }`}>
              {extractedData.audit_results.compliant ? (
                <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm text-white">
                  {extractedData.audit_results.compliant ? "Document Completely Compliant" : "Compliance Policy Infractions Tracked"}
                </h4>

                {extractedData.audit_results.compliant ? (
                  <p className="text-xs text-slate-400 mt-1">This invoice satisfies all local maximum unit spend caps and tax requirements.</p>
                ) : (
                  /* Using list-none to kill the bullet point, flex to space out the badge and text nicely */
                  <ul className="list-none p-0 m-0 mt-3 space-y-2">
                    {extractedData.audit_results.flags.map((flag: any, index: number) => (
                      <li key={index} className="flex items-start gap-3 text-xs">
                        <span className="font-mono text-[10px] font-bold bg-rose-500/15 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20 uppercase tracking-wider shrink-0 mt-0.5">
                          {flag.type}
                        </span>
                        <span className="text-slate-300 leading-relaxed">{flag.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Render full explicit JSON structure returned directly by python server */}
            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs overflow-auto max-h-[300px] custom-scrollbar">
              <pre className="text-emerald-400/90">{JSON.stringify(extractedData, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}