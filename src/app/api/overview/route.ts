import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const municipios = await db.municipio.findMany()
    const barrios = await db.barrio.count()

    // KPIs globales (del resumen ejecutivo - página 11)
    const totalObras = municipios.reduce((sum, m) => sum + m.totalObras, 0)
    const totalAreaM2 = municipios.reduce((sum, m) => sum + m.totalAreaM2, 0)
    const totalSold = municipios.reduce((sum, m) => sum + m.soldUnits, 0)
    const totalImmediate = municipios.reduce((sum, m) => sum + m.immediateOffer, 0)
    const totalFuture = municipios.reduce((sum, m) => sum + m.futureOffer, 0)
    const totalNotCommercial = municipios.reduce((sum, m) => sum + m.notCommercial, 0)

    // Precio promedio ponderado por área
    const municipiosWithPrice = municipios.filter(m => m.avgPricePerM2 !== null)
    const totalAreaWithPrice = municipiosWithPrice.reduce((sum, m) => sum + m.totalAreaM2, 0)
    const weightedPrice = municipiosWithPrice.reduce(
      (sum, m) => sum + (m.avgPricePerM2 || 0) * m.totalAreaM2,
      0
    ) / totalAreaWithPrice

    // Distribución por estado
    const avgPctStopped = municipios.reduce((sum, m) => sum + m.pctStopped, 0) / municipios.length
    const avgPctInExecution = municipios.reduce((sum, m) => sum + m.pctInExecution, 0) / municipios.length
    const avgPctActive = municipios.reduce((sum, m) => sum + m.pctActive, 0) / municipios.length

    return NextResponse.json({
      success: true,
      data: {
        totalObras,
        totalAreaM2,
        totalBarrios: barrios,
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
        topMunicipio: municipios.reduce((max, m) =>
          m.totalObras > max.totalObras ? m : max, municipios[0]).name,
        topPriceMunicipio: municipiosWithPrice.reduce((max, m) =>
          (m.avgPricePerM2 || 0) > (max.avgPricePerM2 || 0) ? m : max, municipiosWithPrice[0]).name,
      },
      meta: {
        source: "ROE 2025-2 - Oficina Nacional de Estadística (ONE) - República Dominicana",
        period: "Segundo semestre 2025",
        coverage: "Región Metropolitana - República Dominicana",
      },
    })
  } catch (error) {
    console.error("Error fetching overview:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener resumen" },
      { status: 500 }
    )
  }
}
