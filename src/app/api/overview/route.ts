import { NextResponse } from "next/server"
import { data } from "@/lib/data"

export const runtime = "nodejs"

export async function GET() {
  try {
    const overview = data.getOverview()
    return NextResponse.json({
      success: true,
      data: overview,
      meta: {
        source: data.meta.source,
        period: data.meta.period,
        coverage: data.meta.coverage,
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
