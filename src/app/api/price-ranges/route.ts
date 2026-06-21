import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    const priceRanges = await db.priceRange.findMany({
      orderBy: { range: "asc" },
    })

    return NextResponse.json({
      success: true,
      data: priceRanges,
      meta: {
        source: "ROE 2025-2 - Oficina Nacional de Estadística (ONE) - República Dominicana",
      },
    })
  } catch (error) {
    console.error("Error fetching price ranges:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener rangos de precio" },
      { status: 500 }
    )
  }
}
