// Serverless-friendly data layer
// Reads from bundled JSON files instead of Prisma (works on Vercel, Netlify, etc.)

import municipiosData from "@/data/municipios.json"
import barriosData from "@/data/barrios.json"
import priceRangesData from "@/data/price-ranges.json"

export interface MunicipioRecord {
  id: string
  name: string
  pctActive: number
  pctStopped: number
  pctInExecution: number
  pctCompleted: number
  pctAbandoned: number
  pctOnPlans: number
  totalObras: number
  activeObras: number
  totalAreaM2: number
  individualAreaM2: number
  pctAreaShare: number
  pctApartments: number
  pctHouses: number
  soldUnits: number
  immediateOffer: number
  futureOffer: number
  notCommercial: number
  avgPricePerM2: number | null
  pctSmall: number
  pctMedium: number
  pctLarge: number
  pctXLarge: number
  pctXXLarge: number
  pctMega: number
}

export interface BarrioRecord {
  id: string
  name: string
  municipioId: string
  municipioName: string
  totalObras: number
  totalAreaM2: number
  pctAreaShare: number
  avgPricePerM2: number | null
  obrasRank: number | null
  areaRank: number | null
  priceRank: number | null
  category: string
}

export interface PriceRangeRecord {
  id: string
  range: string
  label: string
  pctUnits: number
  pctArea: number
}

const municipios = municipiosData as MunicipioRecord[]
const barrios = barriosData as BarrioRecord[]
const priceRanges = priceRangesData as PriceRangeRecord[]

export const data = {
  // Municipios
  getAllMunicipios: (): MunicipioRecord[] => [...municipios],

  getMunicipioById: (id: string): MunicipioRecord | undefined =>
    municipios.find((m) => m.id === id),

  getMunicipiosByIds: (ids: string[]): MunicipioRecord[] =>
    municipios.filter((m) => ids.includes(m.id)),

  getBarriosByMunicipio: (municipioId: string): BarrioRecord[] =>
    barrios.filter((b) => b.municipioId === municipioId),

  countBarriosByMunicipio: (municipioId: string): number =>
    barrios.filter((b) => b.municipioId === municipioId).length,

  // Barrios
  getAllBarrios: (): BarrioRecord[] => [...barrios],

  getBarriosFiltered: (filters: {
    municipioId?: string
    category?: string
    minObras?: number
    limit?: number
  }): BarrioRecord[] => {
    let result = [...barrios]
    if (filters.municipioId) result = result.filter((b) => b.municipioId === filters.municipioId)
    if (filters.category) result = result.filter((b) => b.category === filters.category)
    if (filters.minObras && filters.minObras > 0) result = result.filter((b) => b.totalObras >= filters.minObras!)
    if (filters.limit && filters.limit > 0) result = result.slice(0, filters.limit)
    return result
  },

  countBarrios: (): number => barrios.length,

  // Price ranges
  getAllPriceRanges: (): PriceRangeRecord[] => [...priceRanges],

  // Overview / KPIs globales
  getOverview: () => {
    const totalObras = municipios.reduce((sum, m) => sum + m.totalObras, 0)
    const totalAreaM2 = municipios.reduce((sum, m) => sum + m.totalAreaM2, 0)
    const totalSold = municipios.reduce((sum, m) => sum + m.soldUnits, 0)
    const totalImmediate = municipios.reduce((sum, m) => sum + m.immediateOffer, 0)
    const totalFuture = municipios.reduce((sum, m) => sum + m.futureOffer, 0)
    const totalNotCommercial = municipios.reduce((sum, m) => sum + m.notCommercial, 0)

    const municipiosWithPrice = municipios.filter((m) => m.avgPricePerM2 !== null)
    const totalAreaWithPrice = municipiosWithPrice.reduce((sum, m) => sum + m.totalAreaM2, 0)
    const weightedPrice =
      totalAreaWithPrice > 0
        ? municipiosWithPrice.reduce(
            (sum, m) => sum + (m.avgPricePerM2 || 0) * m.totalAreaM2,
            0
          ) / totalAreaWithPrice
        : 0

    const avgPctStopped = municipios.reduce((sum, m) => sum + m.pctStopped, 0) / municipios.length
    const avgPctInExecution = municipios.reduce((sum, m) => sum + m.pctInExecution, 0) / municipios.length
    const avgPctActive = municipios.reduce((sum, m) => sum + m.pctActive, 0) / municipios.length

    const topMunicipio = municipios.reduce((max, m) => (m.totalObras > max.totalObras ? m : max), municipios[0])
    const topPriceMunicipio = municipiosWithPrice.reduce(
      (max, m) => ((m.avgPricePerM2 || 0) > (max.avgPricePerM2 || 0) ? m : max),
      municipiosWithPrice[0]
    )

    return {
      totalObras,
      totalAreaM2,
      totalBarrios: barrios.length,
      totalMunicipios: municipios.length,
      avgPricePerM2: Math.round(weightedPrice),
      avgPctStopped: Math.round(avgPctStopped * 10) / 10,
      avgPctInExecution: Math.round(avgPctInExecution * 10) / 10,
      avgPctActive: Math.round(avgPctActive * 10) / 10,
      marketUnits: {
        sold: totalSold,
        immediateOffer: totalImmediate,
        futureOffer: totalFuture,
        notCommercial: totalNotCommercial,
        total: totalSold + totalImmediate + totalFuture + totalNotCommercial,
      },
      topMunicipio: topMunicipio.name,
      topPriceMunicipio: topPriceMunicipio.name,
    }
  },

  meta: {
    source: "ROE 2025-2 - Oficina Nacional de Estadística (ONE) - República Dominicana",
    period: "Segundo semestre 2025",
    coverage: "Región Metropolitana - República Dominicana",
  },
}
