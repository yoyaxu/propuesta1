import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { calculateInvestmentScore, type InvestmentProfile } from "@/lib/investment-score"

export const runtime = "nodejs"
export const maxDuration = 60

interface AdvisorRequest {
  profile: InvestmentProfile
  budget: number // Presupuesto en RD$
  propertyType: "apartamento" | "casa" | "indistinto"
  horizon: "corto" | "mediano" | "largo" // 1-2 / 3-5 / 6+ años
  goal: "renta" | "reventa" | "residencia" | "diversificar"
  additionalContext?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: AdvisorRequest = await request.json()
    const { profile, budget, propertyType, horizon, goal, additionalContext } = body

    // Fetch all municipios with scores
    const municipios = await db.municipio.findMany({ include: { barrios: true } })

    const municipiosWithScores = municipios.map((m) => {
      const score = calculateInvestmentScore(
        {
          name: m.name,
          avgPricePerM2: m.avgPricePerM2,
          pctInExecution: m.pctInExecution,
          pctStopped: m.pctStopped,
          pctActive: m.pctActive,
          totalAreaM2: m.totalAreaM2,
          pctAreaShare: m.pctAreaShare,
          totalObras: m.totalObras,
          soldUnits: m.soldUnits,
          immediateOffer: m.immediateOffer,
          futureOffer: m.futureOffer,
          notCommercial: m.notCommercial,
          pctApartments: m.pctApartments,
        },
        profile
      )
      return {
        name: m.name,
        totalObras: m.totalObras,
        totalAreaM2: m.totalAreaM2,
        avgPricePerM2: m.avgPricePerM2,
        pctInExecution: m.pctInExecution,
        pctStopped: m.pctStopped,
        pctApartments: m.pctApartments,
        pctHouses: m.pctHouses,
        soldUnits: m.soldUnits,
        immediateOffer: m.immediateOffer,
        futureOffer: m.futureOffer,
        notCommercial: m.notCommercial,
        score: score.total,
        scoreGrades: score.grades,
        riskLevel: score.riskLevel,
      }
    })

    // Calcular m² aproximado que el usuario puede comprar con su presupuesto
    const affordableMunicipios = municipiosWithScores
      .filter((m) => m.avgPricePerM2 !== null && m.avgPricePerM2 > 0)
      .map((m) => ({
        ...m,
        approxM2: Math.round(budget / m.avgPricePerM2!),
        approxM2With25pctDown: Math.round((budget * 0.75) / m.avgPricePerM2!), // 25% inicial
      }))

    // Top barrios por score (filtrado por municipio top)
    const topBarrios = await db.barrio.findMany({
      where: { avgPricePerM2: { not: null } },
      include: { municipio: true },
      take: 10,
    })

    const context = {
      perfilInversor: profile,
      presupuesto: budget,
      presupuestoFormateado: `RD$${budget.toLocaleString("es-DO")}`,
      tipoPropiedad: propertyType,
      horizonte: horizon,
      objetivo: goal,
      contextoAdicional: additionalContext || "Ninguno",
      municipios: affordableMunicipios,
      topBarrios: topBarrios.map((b) => ({
        nombre: b.name,
        municipio: b.municipio.name,
        precioM2: b.avgPricePerM2,
        obras: b.totalObras,
        categoria: b.category,
      })),
      periodo: "ROE 2025-2 (segundo semestre 2025)",
      cobertura: "Región Metropolitana de República Dominicana",
    }

    // Construir prompt para el LLM
    const systemPrompt = `Eres un asesor inmobiliario experto en el mercado de República Dominicana, especializado en la Región Metropolitana. Tienes acceso a datos oficiales del ROE 2025-2 (Registro de Oferta de Edificaciones) de la Oficina Nacional de Estadística (ONE).

Tu tarea es analizar el perfil del inversor y los datos de municipios y barrios disponibles, y emitir una recomendación profesional, específica y accionable.

FORMATO DE RESPUESTA (usa SIEMPRE este formato con markdown):

## 🎯 Recomendación Principal
[1-2 oraciones con la recomendación directa]

## 📍 Top 3 Municipios Recomendados
Para cada uno:
- **Nombre**: ...
- **Precio por m²**: RD$X
- **m² aproximados con tu presupuesto**: Xm²
- **Score de inversión**: X/100
- **Por qué encaja con tu perfil**: ... (2 líneas)

## 🏙️ Barrios Destacados
- **Barrio 1** (Municipio) — RD$X/m² — razón
- **Barrio 2** (Municipio) — RD$X/m² — razón
- **Barrio 3** (Municipio) — RD$X/m² — razón

## ⚖️ Análisis de Riesgo
[2-3 puntos sobre los riesgos específicos según su perfil y presupuesto]

## 💡 Estrategia Sugerida
[3 pasos accionables: cómo aprovechar la oportunidad, qué evitar, cuándo comprar]

## 📊 Métricas Clave del Mercado Actual
- Obras activas vs paralizadas en la región
- Tendencia de precios (rangos)
- Liquidez disponible (oferta inmueble)

Sé específico, concreto y usa los datos reales del ROE 2025-2. No inventes cifras. Si un municipio no tiene datos de precio, indícalo. Responde SIEMPRE en español dominicano.`

    const userPrompt = `Analiza este perfil de inversor y emite tu recomendación:

PERFIL DEL INVERSOR:
- Perfil de riesgo: ${profile}
- Presupuesto: ${context.presupuestoFormateado} (RD$ dominicanos)
- Tipo de propiedad deseada: ${propertyType}
- Horizonte de inversión: ${horizon} plazo
- Objetivo principal: ${goal}
- Contexto adicional: ${additionalContext || "Ninguno"}

DATOS DE MUNICIPIOS DISPONIBLES (ROE 2025-2):
${JSON.stringify(affordableMunicipios, null, 2)}

TOP BARRIOS CON PRECIOS REGISTRADOS:
${JSON.stringify(context.topBarrios, null, 2)}

PERIODO DE DATOS: ${context.periodo}
COBERTURA: ${context.cobertura}

Genera tu análisis siguiendo el formato indicado. Sé específico con cifras y recomendaciones accionables.`

    // Llamar al LLM con z-ai-web-dev-sdk
    let aiAnalysis: string
    try {
      const ZAI = (await import("z-ai-web-dev-sdk")).default
      const zai = await ZAI.create()
      const completion = await zai.chat.completions.create({
        messages: [
          { role: "assistant", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        thinking: { type: "disabled" },
      })
      aiAnalysis = completion.choices[0]?.message?.content || ""
    } catch (err) {
      console.error("LLM error, using fallback:", err)
      aiAnalysis = generateFallbackAnalysis(context, affordableMunicipios)
    }

    return NextResponse.json({
      success: true,
      data: {
        analysis: aiAnalysis,
        context: {
          budget,
          profile,
          affordableMunicipios: affordableMunicipios.map((m) => ({
            name: m.name,
            avgPricePerM2: m.avgPricePerM2,
            approxM2: m.approxM2,
            score: m.score,
            riskLevel: m.riskLevel,
          })),
        },
        meta: {
          source: "ROE 2025-2 - Oficina Nacional de Estadística (ONE)",
          generatedAt: new Date().toISOString(),
        },
      },
    })
  } catch (error) {
    console.error("Error in AI advisor:", error)
    return NextResponse.json(
      { success: false, error: "Error al generar análisis: " + (error as Error).message },
      { status: 500 }
    )
  }
}

// Fallback en caso de fallo del LLM
function generateFallbackAnalysis(context: any, municipios: any[]): string {
  const top3 = [...municipios].sort((a, b) => b.score - a.score).slice(0, 3)

  return `## 🎯 Recomendación Principal
Basado en tu perfil ${context.perfilInversor} y presupuesto de ${context.presupuestoFormateado}, te recomiendo enfocarte en ${top3[0]?.name || "Santo Domingo Este"} como opción principal, dado su balance entre accesibilidad y potencial de crecimiento.

## 📍 Top 3 Municipios Recomendados
${top3.map((m, i) => `- **${i + 1}. ${m.name}**: RD$${m.avgPricePerM2?.toLocaleString("es-DO") || "N/A"}/m² | ~${m.approxM2}m² con tu presupuesto | Score: ${m.score}/100`).join("\n")}

## ⚖️ Análisis de Riesgo
- Vigila el porcentaje de obras paralizadas en cada zona
- Considera la liquidez (oferta inmediata disponible)
- Diversifica entre 2 municipios para mitigar riesgo sectorial

## 💡 Estrategia Sugerida
1. Visita al menos 3 proyectos en cada municipio antes de decidir
2. Prioriza barrios con alta actividad de ejecución (>30%)
3. Evita zonas con >70% de obras paralizadas

## 📊 Métricas Clave
- Periodo: ${context.periodo}
- Cobertura: ${context.cobertura}

*Nota: Análisis generado con datos del ROE 2025-2. Para recomendaciones más detalladas, intenta de nuevo.*`
}
