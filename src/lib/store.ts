"use client"

import { create } from "zustand"
import type { InvestmentProfile } from "@/lib/investment-score"

interface TerrenoForteState {
  // Perfil de inversión seleccionado (afecta scoring global)
  profile: InvestmentProfile
  setProfile: (p: InvestmentProfile) => void

  // IDs de municipios seleccionados para comparar
  compareIds: string[]
  toggleCompare: (id: string) => void
  clearCompare: () => void

  // Sección activa (para navegación)
  activeSection: string
  setActiveSection: (s: string) => void
}

export const useTerrenoForte = create<TerrenoForteState>((set) => ({
  profile: "equilibrado",
  setProfile: (p) => set({ profile: p }),

  compareIds: [],
  toggleCompare: (id) =>
    set((state) => {
      if (state.compareIds.includes(id)) {
        return { compareIds: state.compareIds.filter((x) => x !== id) }
      }
      if (state.compareIds.length >= 3) {
        // Reemplazar el último
        return { compareIds: [...state.compareIds.slice(1), id] }
      }
      return { compareIds: [...state.compareIds, id] }
    }),
  clearCompare: () => set({ compareIds: [] }),

  activeSection: "dashboard",
  setActiveSection: (s) => set({ activeSection: s }),
}))
