import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { calculateInvestmentScore, type InvestmentProfile } from "@/lib/investment-score"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const profile = (searchParams.get("profile") || "equilibrado") as InvestmentProfile
    const sortBy = searchParams.get("sortBy") || "score"

    const municipios = await db.municipio.findMany({
      include: { barrios: true },
    })

    const result = municipios.map((m) => {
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
        id: m.id,
        name: m.name,
        totalObras: m.totalObras,
        activeObras: m.activeObras,
        totalAreaM2: m.totalAreaM2,
        individualAreaM2: m.individualAreaM2,
        avgPricePerM2: m.avgPricePerM2,
        pctAreaShare: m.pctAreaShare,
        pctActive: m.pctActive,
        pctStopped: m.pctStopped,
        pctInExecution: m.pctInExecution,
        pctCompleted: m.pctCompleted,
        pctAbandoned: m.pctAbandoned,
        pctApartments: m.pctApartments,
        pctHouses: m.pctHouses,
        soldUnits: m.soldUnits,
        immediateOffer: m.immediateOffer,
        futureOffer: m.futureOffer,
        notCommercial: m.notCommercial,
        barriosCount: m.barrios.length,
        score,
      }
    })

    if (sortBy === "score") {
      result.sort((a, b) => b.score.total - a.score.total)
    } else if (sortBy === "price-asc") {
      result.sort((a, b) => (a.avgPricePerM2 ?? Infinity) - (b.avgPricePerM2 ?? Infinity))
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => (b.avgPricePerM2 ?? 0) - (a.avgPricePerM2 ?? 0))
    } else if (sortBy === "obras") {
      result.sort((a, b) => b.totalObras - a.totalObras)
    } else if (sortBy === "area") {
      result.sort((a, b) => b.totalAreaM2 - a.totalAreaM2)
    }

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        profile,
        total: result.length,
        source: "ROE 2025-2 - Oficina Nacional de Estadística (ONE) - República Dominicana",
      },
    })
  } catch (error) {
    console.error("Error fetching municipios:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener municipios" },
      { status: 500 }
    )
  }
}
