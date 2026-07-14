/**
 * Export history (Zustand + localStorage persistence).
 *
 * Every real export produced by the Export Center (Markdown, PDF,
 * JSON, ZIP) is recorded here so "Recent exports" reflects what the
 * person has actually generated, and survives a page refresh via
 * `zustand/middleware`'s `persist`.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { ExportFormat } from "../utils/blueprintExport";

export interface ExportHistoryEntry {
  id: string;
  projectName: string;
  filename: string;
  format: ExportFormat;
  sizeBytes: number;
  createdAt: string; // ISO timestamp
}

interface ExportHistoryState {
  history: ExportHistoryEntry[];
  addExport: (entry: Omit<ExportHistoryEntry, "id" | "createdAt">) => void;
  clearHistory: () => void;
}

const MAX_HISTORY_ENTRIES = 25;

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const useExportHistoryStore = create<ExportHistoryState>()(
  persist(
    (set, get) => ({
      history: [],

      addExport: (entry) => {
        const newEntry: ExportHistoryEntry = {
          ...entry,
          id: makeId(),
          createdAt: new Date().toISOString(),
        };
        set({
          history: [newEntry, ...get().history].slice(0, MAX_HISTORY_ENTRIES),
        });
      },

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "devmentor-export-history",
    }
  )
);
