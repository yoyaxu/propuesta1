// Shared types for TerrenoForte RD frontend

export interface InvestmentScore {
  total: number
  grades: {
    accessibility: number
    marketActivity: number
    liquidity: number
    scale: number
    stability: number
    commercialization: number
  }
  recommendation: string
  riskLevel: "Bajo" | "Medio" | "Alto"
  expectedReturn: string
}

export interface MunicipioData {
  id: string
  name: string
  totalObras: number
  activeObras: number
  totalAreaM2: number
  individualAreaM2: number
  avgPricePerM2: number | null
  pctAreaShare: number
  pctActive: number
  pctStopped: number
  pctInExecution: number
  pctCompleted: number
  pctAbandoned: number
  pctApartments: number
  pctHouses: number
  soldUnits: number
  immediateOffer: number
  futureOffer: number
  notCommercial: number
  barriosCount: number
  score: InvestmentScore
}

export interface BarrioData {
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

export interface OverviewData {
  totalObras: number
  totalAreaM2: number
  totalBarrios: number
  totalMunicipios: number
  avgPricePerM2: number
  avgPctStopped: number
  avgPctInExecution: number
  avgPctActive: number
  marketUnits: {
    sold: number
    immediateOffer: number
    futureOffer: number
    notCommercial: number
    total: number
  }
  topMunicipio: string
  topPriceMunicipio: string
}

export interface PriceRangeData {
  id: string
  range: string
  label: string
  pctUnits: number
  pctArea: number
}

export interface CompareResponse {
  success: boolean
  data: MunicipioData[]
  winners: {
    lowestPrice: string
    highestActivity: string
    lowestRisk: string
    bestScore: string
    mostLiquidity: string
  }
}

export interface AIAdvisorResponse {
  success: boolean
  data: {
    analysis: string
    context: {
      budget: number
      profile: string
      affordableMunicipios: Array<{
        name: string
        avgPricePerM2: number | null
        approxM2: number
        score: number
        riskLevel: string
      }>
    }
    meta: {
      source: string
      generatedAt: string
    }
  }
}

// Formateo de números en español dominicano
export function formatRD$(value: number | null | undefined): string {
  if (value === null || value === undefined) return "N/D"
  return new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number | null | undefined, decimals = 0): string {
  if (value === null || value === undefined) return "N/D"
  return new Intl.NumberFormat("es-DO", {
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatM2(value: number | null | undefined): string {
  if (value === null || value === undefined) return "N/D"
  return `${formatNumber(value)} m²`
}

// Color según score
export function scoreColor(score: number): string {
  if (score >= 70) return "text-emerald-600"
  if (score >= 55) return "text-teal-600"
  if (score >= 45) return "text-amber-600"
  if (score >= 30) return "text-orange-600"
  return "text-red-600"
}

export function scoreBgColor(score: number): string {
  if (score >= 70) return "bg-emerald-500"
  if (score >= 55) return "bg-teal-500"
  if (score >= 45) return "bg-amber-500"
  if (score >= 30) return "bg-orange-500"
  return "bg-red-500"
}

export function riskColor(risk: string): string {
  switch (risk) {
    case "Bajo":
      return "bg-emerald-100 text-emerald-700 border-emerald-200"
    case "Medio":
      return "bg-amber-100 text-amber-700 border-amber-200"
    case "Alto":
      return "bg-red-100 text-red-700 border-red-200"
    default:
      return "bg-slate-100 text-slate-700 border-slate-200"
  }
}

export function categoryColor(category: string): string {
  switch (category) {
    case "high-value":
      return "bg-emerald-100 text-emerald-700 border-emerald-200"
    case "mid-value":
      return "bg-teal-100 text-teal-700 border-teal-200"
    case "emerging":
      return "bg-amber-100 text-amber-700 border-amber-200"
    case "affordable":
      return "bg-slate-100 text-slate-700 border-slate-200"
    default:
      return "bg-slate-100 text-slate-700 border-slate-200"
  }
}

export function categoryLabel(category: string): string {
  switch (category) {
    case "high-value":
      return "Alto Valor"
    case "mid-value":
      return "Valor Medio"
    case "emerging":
      return "Emergente"
    case "affordable":
      return "Accesible"
    default:
      return category
  }
}
