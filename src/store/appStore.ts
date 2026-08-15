import { create } from "zustand";
import type { Objective } from "../domain/types";

/**
 * Local persistence per the Technical Architecture spec (section 8): handle,
 * language, selected objective, preferences only — never credentials.
 */
type AppState = {
  handle: string | null;
  setHandle: (handle: string | null) => void;
  selectedObjective: Objective;
  setSelectedObjective: (objective: Objective) => void;
  selectedWarId: string | null;
  setSelectedWarId: (warId: string | null) => void;
};

const HANDLE_KEY = "qaswara:handle";

export const useAppStore = create<AppState>((set) => ({
  handle: localStorage.getItem(HANDLE_KEY),
  setHandle: (handle) => {
    if (handle) localStorage.setItem(HANDLE_KEY, handle);
    else localStorage.removeItem(HANDLE_KEY);
    set({ handle });
  },
  selectedObjective: "Balanced",
  setSelectedObjective: (selectedObjective) => set({ selectedObjective }),
  selectedWarId: null,
  setSelectedWarId: (selectedWarId) => set({ selectedWarId }),
}));
