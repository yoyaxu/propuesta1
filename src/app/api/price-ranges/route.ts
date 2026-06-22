import { NextResponse } from "next/server"
import { data } from "@/lib/data"

export const runtime = "nodejs"

export async function GET() {
  try {
    const priceRanges = data.getAllPriceRanges()
    return NextResponse.json({
      success: true,
      data: priceRanges,
      meta: { source: data.meta.source },
    })
  } catch (error) {
    console.error("Error fetching price ranges:", error)
    return NextResponse.json(
      { success: false, error: "Error al obtener rangos de precio" },
      { status: 500 }
    )
  }
}
