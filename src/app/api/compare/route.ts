import { NextRequest, NextResponse } from "next/server"
import { data } from "@/lib/data"
import { calculateInvestmentScore, type InvestmentProfile } from "@/lib/investment-score"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const profile = (searchParams.get("profile") || "equilibrado") as InvestmentProfile
    const ids = searchParams.get("ids")?.split(",").filter(Boolean) || []

    if (ids.length === 0) {
      return NextResponse.json(
        { success: false, error: "Se requieren IDs para comparar" },
        { status: 400 }
      )
    }

    const municipios = data.getMunicipiosByIds(ids)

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
        barriosCount: data.countBarriosByMunicipio(m.id),
        score,
      }
    })

    if (result.length === 0) {
      return NextResponse.json(
        { success: false, error: "No se encontraron municipios con esos IDs" },
        { status: 404 }
      )
    }

    // Identificar ganador por categoría
    const winner = {
      lowestPrice: result.reduce((min, m) =>
        (m.avgPricePerM2 ?? Infinity) < (min.avgPricePerM2 ?? Infinity) ? m : min, result[0]),
      highestActivity: result.reduce((max, m) =>
        m.pctInExecution > max.pctInExecution ? m : max, result[0]),
      lowestRisk: result.reduce((min, m) =>
        m.pctStopped < min.pctStopped ? m : min, result[0]),
      bestScore: result.reduce((max, m) =>
        m.score.total > max.score.total ? m : max, result[0]),
      mostLiquidity: result.reduce((max, m) =>
        m.immediateOffer > max.immediateOffer ? m : max, result[0]),
    }

    return NextResponse.json({
      success: true,
      data: result,
      winners: {
        lowestPrice: winner.lowestPrice?.name,
        highestActivity: winner.highestActivity?.name,
        lowestRisk: winner.lowestRisk?.name,
        bestScore: winner.bestScore?.name,
        mostLiquidity: winner.mostLiquidity?.name,
      },
      meta: { profile, count: result.length },
    })
  } catch (error) {
    console.error("Error comparing municipios:", error)
    return NextResponse.json(
      { success: false, error: "Error al comparar municipios" },
      { status: 500 }
    )
  }
}
