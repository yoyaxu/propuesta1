import { NextRequest, NextResponse } from "next/server"
import { data } from "@/lib/data"

export const runtime = "nodejs"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const municipioId = searchParams.get("municipioId") || undefined
    const category = searchParams.get("category") || undefined
    const minObras = parseInt(searchParams.get("minObras") || "0") || undefined
    const sortBy = searchParams.get("sortBy") || "obras"
    const limit = parseInt(searchParams.get("limit") || "50") || undefined

    const barrios = data.getBarriosFiltered({ municipioId, category, minObras, limit })

    let result = barrios.map((b) => ({
      id: b.id,
      name: b.name,
      municipioId: b.municipioId,
      municipioName: b.municipioName,
      totalObras: b.totalObras,
      totalAreaM2: b.totalAreaM2,
      pctAreaShare: b.pctAreaShare,
      avgPricePerM2: b.avgPricePerM2,
      obrasRank: b.obrasRank,
      areaRank: b.areaRank,
      priceRank: b.priceRank,
      category: b.category,
    }))

    if (sortBy === "obras") {
      result.sort((a, b) => b.totalObras - a.totalObras)
    } else if (sortBy === "area") {
      result.sort((a, b) => b.totalAreaM2 - a.totalAreaM2)
    } else if (sortBy === "price-asc") {
      result.sort((a, b) => (a.avgPricePerM2 ?? Infinity) - (b.avgPricePerM2 ?? Infinity))
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => (b.avgPricePerM2 ?? 0) - (a.avgPricePerM2 ?? 0))
    } else if (sortBy === "rank-obras") {
      result.sort((a, b) => (a.obrasRank ?? 999) - (b.obrasRank ?? 999))
    }

    return NextResponse.json({
      success: true,
      data: result,
      meta: {
        total: result.length,
        source: data.meta.source,
      },
    })
  } catch (error) {
    console.error("Error fetching barrios:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener barrios" },
      { status: 500 }
    )
  }
}
