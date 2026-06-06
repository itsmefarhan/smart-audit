import { create } from 'zustand';

export type ActiveTab = 'overview' | 'auditor' | 'policy';

// Define the shape of a single saved audit history entry
export interface AuditRecord {
  id: string;
  fileName: string;
  timestamp: string;
  invoice_data: {
    vendor: string;
    date: string;
    items: Array<{ description: string; amount: number }>;
    subtotal: number;
    tax: number;
    total: number;
  };
  audit_results: {
    compliant: boolean;
    flags: Array<{ type: string; item: string; message: string }>;
  };
}

export interface PolicySettings {
  maxLineItemAmount: number;
  requireRegionalTax: boolean;
  prohibitedKeywords: string[];
}

interface AuditState {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  currentFile: File | null;
  setCurrentFile: (file: File | null) => void;
  isProcessing: boolean;
  setIsProcessing: (processing: boolean) => void;
  extractedData: any | null;
  setExtractedData: (data: any) => void;
  history: AuditRecord[];
  addRecord: (record: AuditRecord) => void;
  policySettings: PolicySettings;
  updatePolicySettings: (settings: Partial<PolicySettings>) => void;
}

export const useAuditStore = create<AuditState>((set) => ({
  activeTab: 'overview', // Changed to overview so dashboard shows up first
  setActiveTab: (tab) => set({ activeTab: tab }),
  currentFile: null,
  setCurrentFile: (file) => set({ currentFile: file }),
  isProcessing: false,
  setIsProcessing: (processing) => set({ isProcessing: processing }),
  extractedData: null,
  setExtractedData: (data) => set({ extractedData: data }),
  history: [],
  addRecord: (record) => set((state) => ({ history: [record, ...state.history] })),
  policySettings: {
    maxLineItemAmount: 100.00,
    requireRegionalTax: true,
    prohibitedKeywords: ['late fee', 'penalty', 'administrative fee'],
  },
  updatePolicySettings: (newSettings) => set((state) => ({
    policySettings: { ...state.policySettings, ...newSettings }
  })),
}));