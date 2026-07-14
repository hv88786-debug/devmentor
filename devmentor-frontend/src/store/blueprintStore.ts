/**
 * Global blueprint state (Zustand).
 *
 * Holds the last generated blueprint plus request/error/status so
 * the Landing -> Generating -> Blueprint Result flow can share state
 * without prop drilling or re-fetching on navigation.
 */

import { create } from "zustand";

import type { BlueprintRequest, BlueprintResponse } from "../types/blueprint";

export type BlueprintStatus = "idle" | "loading" | "success" | "error";

interface BlueprintState {
  status: BlueprintStatus;
  request: BlueprintRequest | null;
  blueprint: BlueprintResponse | null;
  error: string | null;

  setRequest: (request: BlueprintRequest) => void;
  setBlueprint: (blueprint: BlueprintResponse) => void;
  setError: (message: string) => void;
  reset: () => void;
}

const initialState = {
  status: "idle" as BlueprintStatus,
  request: null,
  blueprint: null,
  error: null,
};

export const useBlueprintStore = create<BlueprintState>()((set) => ({
  ...initialState,

  setRequest: (request) =>
    set({ request, status: "loading", error: null, blueprint: null }),

  setBlueprint: (blueprint) =>
    set({ blueprint, status: "success", error: null }),

  setError: (message) => set({ error: message, status: "error" }),

  reset: () => set({ ...initialState }),
}));
