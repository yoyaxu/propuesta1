import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const municipioId = searchParams.get("municipioId")
    const category = searchParams.get("category")
    const minObras = parseInt(searchParams.get("minObras") || "0")
    const sortBy = searchParams.get("sortBy") || "obras"
    const limit = parseInt(searchParams.get("limit") || "50")

    const where: any = {}
    if (municipioId) where.municipioId = municipioId
    if (category) where.category = category
    if (minObras > 0) where.totalObras = { gte: minObras }

    const barrios = await db.barrio.findMany({
      where,
      include: { municipio: true },
      take: limit,
    })

    let result = barrios.map((b) => ({
      id: b.id,
      name: b.name,
      municipioId: b.municipioId,
      municipioName: b.municipio.name,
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
        source: "ROE 2025-2 - Oficina Nacional de Estadística (ONE) - República Dominicana",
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
