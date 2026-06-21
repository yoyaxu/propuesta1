// Investment Score Calculation Library
// Based on ROE 2025-2 data - computes a smart investment score for municipios/barrios

export type InvestmentProfile = "conservador" | "equilibrado" | "agresivo"

export interface Scoreable {
  name: string
  avgPricePerM2: number | null
  pctInExecution: number
  pctStopped: number
  pctActive: number
  totalAreaM2: number
  pctAreaShare: number
  totalObras: number
  soldUnits: number
  immediateOffer: number
  futureOffer: number
  notCommercial: number
  pctApartments: number
}

export interface InvestmentScore {
  total: number // 0-100
  grades: {
    accessibility: number // Lower price = higher score
    marketActivity: number // Execution %
    liquidity: number // Immediate offer
    scale: number // Area share
    stability: number // Active obras %
    commercialization: number // Sold + immediate / total
  }
  recommendation: string
  riskLevel: "Bajo" | "Medio" | "Alto"
  expectedReturn: string
}

// Pesos por perfil de inversión
const PROFILE_WEIGHTS: Record<InvestmentProfile, Record<keyof InvestmentScore["grades"], number>> = {
  // Conservador: estabilidad y liquidez prioritarias
  conservador: {
    accessibility: 0.10,
    marketActivity: 0.15,
    liquidity: 0.25,
    scale: 0.05,
    stability: 0.30,
    commercialization: 0.15,
  },
  // Equilibrado: balance entre todos los factores
  equilibrado: {
    accessibility: 0.20,
    marketActivity: 0.20,
    liquidity: 0.20,
    scale: 0.10,
    stability: 0.15,
    commercialization: 0.15,
  },
  // Agresivo: accesibilidad (bajo precio) y potencial de escala prioritarios
  agresivo: {
    accessibility: 0.35,
    marketActivity: 0.20,
    liquidity: 0.10,
    scale: 0.20,
    stability: 0.05,
    commercialization: 0.10,
  },
}

// Normalizar un valor dentro de un rango conocido
function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50
  const clamped = Math.max(min, Math.min(max, value))
  return ((clamped - min) / (max - min)) * 100
}

// Invertir (para casos donde menor = mejor, como precio)
function invert(score: number): number {
  return 100 - score
}

// Rangos de referencia (basados en datos del ROE 2025-2)
const RANGES = {
  pricePerM2: { min: 30000, max: 175000 }, // Los Alcarrizos ~31k hasta Piantini ~172k
  pctInExecution: { min: 10, max: 50 }, // 12% (San Antonio) a 47.7% (SD Guzmán)
  pctStopped: { min: 30, max: 85 }, // 31.3% (SD Guzmán) a 80.8% (San Antonio)
  pctActive: { min: 70, max: 90 },
  totalAreaM2: { min: 40000, max: 2900000 },
  pctAreaShare: { min: 0.5, max: 45 },
  totalObras: { min: 100, max: 2400 },
  soldUnits: { min: 0, max: 6000 },
  immediateOffer: { min: 0, max: 5500 },
  futureOffer: { min: 0, max: 500 },
  notCommercial: { min: 100, max: 3700 },
}

export function calculateInvestmentScore(
  data: Scoreable,
  profile: InvestmentProfile = "equilibrado"
): InvestmentScore {
  // 1. Accesibilidad (precio bajo = mejor compra)
  // Si no hay precio, usar un valor neutral
  const priceScore = data.avgPricePerM2
    ? invert(normalize(data.avgPricePerM2, RANGES.pricePerM2.min, RANGES.pricePerM2.max))
    : 50

  // 2. Actividad del mercado (% en ejecución, mayor = mejor)
  const marketActivityScore = normalize(
    data.pctInExecution,
    RANGES.pctInExecution.min,
    RANGES.pctInExecution.max
  )

  // 3. Liquidez (oferta inmediata, mayor = más opciones de compra)
  const liquidityScore = normalize(
    data.immediateOffer,
    RANGES.immediateOffer.min,
    RANGES.immediateOffer.max
  )

  // 4. Escala (área total, mayor = más desarrollo)
  const scaleScore = normalize(
    data.totalAreaM2,
    RANGES.totalAreaM2.min,
    RANGES.totalAreaM2.max
  )

  // 5. Estabilidad (% activas - mayor = mercado consolidado)
  const stabilityScore = normalize(
    data.pctActive,
    RANGES.pctActive.min,
    RANGES.pctActive.max
  )

  // 6. Comercialización (unidades vendidas + oferta inmediata / total unidades)
  const totalUnits = data.soldUnits + data.immediateOffer + data.futureOffer + data.notCommercial
  const commercializationRate = totalUnits > 0
    ? ((data.soldUnits + data.immediateOffer) / totalUnits) * 100
    : 0
  const commercializationScore = normalize(commercializationRate, 0, 100)

  const grades = {
    accessibility: Math.round(priceScore),
    marketActivity: Math.round(marketActivityScore),
    liquidity: Math.round(liquidityScore),
    scale: Math.round(scaleScore),
    stability: Math.round(stabilityScore),
    commercialization: Math.round(commercializationScore),
  }

  // Score total con pesos del perfil
  const weights = PROFILE_WEIGHTS[profile]
  const total = Math.round(
    Object.entries(grades).reduce(
      (sum, [key, val]) => sum + val * weights[key as keyof typeof weights],
      0
    )
  )

  // Nivel de riesgo
  const stoppedPenalty = normalize(data.pctStopped, RANGES.pctStopped.min, RANGES.pctStopped.max)
  let riskLevel: InvestmentScore["riskLevel"] = "Medio"
  if (total >= 65 && stoppedPenalty < 40) riskLevel = "Bajo"
  else if (total < 45 || stoppedPenalty > 70) riskLevel = "Alto"

  // Recomendación basada en perfil y score
  let recommendation = ""
  let expectedReturn = ""

  if (profile === "conservador") {
    if (total >= 65) {
      recommendation = "Mercado consolidado con alta liquidez. Ideal para inversión estable con flujo de renta predecible."
      expectedReturn = "Retorno anual estimado: 6-9%"
    } else if (total >= 45) {
      recommendation = "Mercado moderado. Buena opción para diversificación, vigilar dinámica de ejecución."
      expectedReturn = "Retorno anual estimado: 7-10%"
    } else {
      recommendation = "Mercado con alta incertidumbre. No recomendado para perfil conservador."
      expectedReturn = "Retorno incierto, alto riesgo de iliquidez"
    }
  } else if (profile === "equilibrado") {
    if (total >= 65) {
      recommendation = "Balance óptimo entre precio, liquidez y crecimiento. Recomendado para inversión de mediano plazo."
      expectedReturn = "Retorno anual estimado: 9-13%"
    } else if (total >= 45) {
      recommendation = "Oportunidad con riesgos controlables. Analizar casos específicos antes de invertir."
      expectedReturn = "Retorno anual estimado: 10-15%"
    } else {
      recommendation = "Mercado estancado. Solo considerar si hay oportunidades puntuales con descuento."
      expectedReturn = "Retorno variable, requiere timing preciso"
    }
  } else {
    // agresivo
    if (total >= 65) {
      recommendation = "Alto potencial de revalorización. Zona con momentum positivo para flip y desarrollo."
      expectedReturn = "Retorno anual estimado: 15-22%"
    } else if (total >= 45) {
      recommendation = "Zona emergente con potencial. Ideal para compra con descuento y espera de revalorización."
      expectedReturn = "Retorno anual estimado: 18-28%"
    } else {
      recommendation = "Alto riesgo pero potencial de ganancia elevado. Solo para inversores con capital paciente."
      expectedReturn = "Retorno potencial 25%+ si el mercado se recupera"
    }
  }

  return {
    total,
    grades,
    recommendation,
    riskLevel,
    expectedReturn,
  }
}

// Helper para convertir perfil a etiqueta legible
export const PROFILE_LABELS: Record<InvestmentProfile, { label: string; description: string; icon: string }> = {
  conservador: {
    label: "Conservador",
    description: "Estabilidad y liquidez prioritarias. Ideal para flujo de renta estable.",
    icon: "🛡️",
  },
  equilibrado: {
    label: "Equilibrado",
    description: "Balance entre precio, crecimiento y riesgo. Perfil versátil.",
    icon: "⚖️",
  },
  agresivo: {
    label: "Agresivo",
    description: "Busca revalorización alta. Tolerante al riesgo y al horizonte largo.",
    icon: "🚀",
  },
}

// Etiquetas para los componentes del score
export const SCORE_COMPONENT_LABELS: Record<keyof InvestmentScore["grades"], { label: string; description: string }> = {
  accessibility: {
    label: "Accesibilidad",
    description: "Precio por m² accesible (menor precio = mejor compra)",
  },
  marketActivity: {
    label: "Actividad",
    description: "% de obras en ejecución (confianza del mercado)",
  },
  liquidity: {
    label: "Liquidez",
    description: "Oferta inmediata disponible (facilidad de compra)",
  },
  scale: {
    label: "Escala",
    description: "Tamaño del mercado (área total desarrollada)",
  },
  stability: {
    label: "Estabilidad",
    description: "% de obras activas (mercado consolidado)",
  },
  commercialization: {
    label: "Comercialización",
    description: "Tasa de unidades vendidas/disponibles",
  },
}
