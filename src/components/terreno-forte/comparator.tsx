"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Cell,
} from "recharts"
import { Scale, X, Plus, Trophy, Sparkles, TrendingUp } from "lucide-react"
import type { MunicipioData, CompareResponse } from "@/lib/types"
import { formatNumber, formatRD$, formatM2, scoreColor, riskColor } from "@/lib/types"
import { SCORE_COMPONENT_LABELS } from "@/lib/investment-score"

interface ComparatorProps {
  compareIds: string[]
  toggleCompare: (id: string) => void
  clearCompare: () => void
  profile: string
}

const COLORS = ["#10b981", "#14b8a6", "#f59e0b"]

export function Comparator({ compareIds, toggleCompare, clearCompare, profile }: ComparatorProps) {
  const [allMunicipios, setAllMunicipios] = useState<MunicipioData[]>([])
  const [compareData, setCompareData] = useState<CompareResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [compLoading, setCompLoading] = useState(false)

  // Cargar todos los municipios
  useEffect(() => {
    async function load() {
      setLoading(true)
      const res = await fetch(`/api/municipios?profile=${profile}`).then((r) => r.json())
      setAllMunicipios(res.data)
      setLoading(false)
    }
    load()
  }, [profile])

  // Cargar comparación cuando cambian los IDs
  useEffect(() => {
    if (compareIds.length === 0) {
      return
    }
    let cancelled = false
    async function loadCompare() {
      setCompLoading(true)
      try {
        const res = await fetch(`/api/compare?ids=${compareIds.join(",")}&profile=${profile}`).then((r) => r.json())
        if (!cancelled) {
          setCompareData(res)
        }
      } finally {
        if (!cancelled) setCompLoading(false)
      }
    }
    loadCompare()
    return () => { cancelled = true }
  }, [compareIds, profile])

  // Cuando no hay seleccionados, limpiar compareData
  const hasNoSelection = compareIds.length === 0
  useEffect(() => {
    if (hasNoSelection) {
      setCompareData(null)
    }
  }, [hasNoSelection])

  // Datos para gráfico comparativo de precios
  const priceChartData = compareData?.data.map((m, i) => ({
    name: shortName(m.name),
    fullName: m.name,
    precio: m.avgPricePerM2 ?? 0,
    color: COLORS[i % COLORS.length],
  })) || []

  // Datos para radar comparativo
  const radarDimensions = Object.keys(SCORE_COMPONENT_LABELS)
  const radarChartData = radarDimensions.map((dim) => {
    const row: any = { dimension: SCORE_COMPONENT_LABELS[dim as keyof typeof SCORE_COMPONENT_LABELS].label }
    compareData?.data.forEach((m, i) => {
      row[m.name] = m.score.grades[dim as keyof typeof m.score.grades]
    })
    return row
  })

  return (
    <div className="space-y-6">
      {/* Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Scale className="h-5 w-5 text-emerald-600" />
            Comparador de municipios
          </CardTitle>
          <CardDescription>
            Selecciona hasta 3 municipios para comparar lado a lado · Perfil: {profile}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-1.5 block">
                Añadir municipio al comparador
              </label>
              <Select value="" onValueChange={(v) => toggleCompare(v)}>
                <SelectTrigger>
                  <SelectValue placeholder={
                    compareIds.length >= 3
                      ? "Máximo 3 alcanzado (quita uno para añadir otro)"
                      : "Seleccionar municipio..."
                  } />
                </SelectTrigger>
                <SelectContent>
                  {allMunicipios
                    .filter((m) => !compareIds.includes(m.id))
                    .map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.name} · {formatRD$(m.avgPricePerM2)}/m² · Score {m.score.total}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            {compareIds.length > 0 && (
              <Button variant="outline" onClick={clearCompare} className="sm:mt-5">
                <X className="mr-1 h-4 w-4" /> Limpiar
              </Button>
            )}
          </div>

          {/* Chips de seleccionados */}
          {compareIds.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {compareData?.data.map((m, i) => (
                <Badge
                  key={m.id}
                  variant="outline"
                  className="flex items-center gap-1.5 py-1.5 pl-3 pr-1.5"
                  style={{ borderColor: COLORS[i % COLORS.length], color: COLORS[i % COLORS.length] }}
                >
                  <span className="font-semibold">{m.name}</span>
                  <button
                    onClick={() => toggleCompare(m.id)}
                    className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-slate-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {compareIds.length === 0 ? (
        <EmptyState />
      ) : compLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {compareIds.map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      ) : compareData && compareData.data.length > 0 ? (
        <>
          {/* Winners banner */}
          <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Trophy className="h-6 w-6 text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">Ganadores por categoría</h3>
                  <p className="text-xs text-slate-600 mb-3">El mejor municipio en cada métrica clave</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    <WinnerChip label="Mejor Score" value={compareData.winners.bestScore} icon="🏆" />
                    <WinnerChip label="Más Accesible" value={compareData.winners.lowestPrice} icon="💰" />
                    <WinnerChip label="Más Activo" value={compareData.winners.highestActivity} icon="📈" />
                    <WinnerChip label="Menos Riesgo" value={compareData.winners.lowestRisk} icon="🛡️" />
                    <WinnerChip label="Más Líquido" value={compareData.winners.mostLiquidity} icon="💧" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Side-by-side comparison cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {compareData.data.map((m, i) => (
              <CompareCard key={m.id} municipio={m} color={COLORS[i % COLORS.length]} onRemove={() => toggleCompare(m.id)} />
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Precio chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Precio por m²</CardTitle>
                <CardDescription>Comparativa de precio promedio de apartamentos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priceChartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: "#1e293b", fontSize: 12 }} stroke="#cbd5e1" />
                      <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fill: "#64748b", fontSize: 11 }} stroke="#cbd5e1" />
                      <Tooltip
                        formatter={(v: any) => [formatRD$(v), "Precio/m²"]}
                        contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "13px" }}
                      />
                      <Bar dataKey="precio" radius={[6, 6, 0, 0]}>
                        {priceChartData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Radar comparativo */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Perfil de inversión</CardTitle>
                <CardDescription>Comparativa de componentes del score</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarChartData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="dimension" tick={{ fill: "#1e293b", fontSize: 11 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                      {compareData.data.map((m, i) => (
                        <Radar
                          key={m.id}
                          name={shortName(m.name)}
                          dataKey={m.name}
                          stroke={COLORS[i % COLORS.length]}
                          fill={COLORS[i % COLORS.length]}
                          fillOpacity={0.15}
                          strokeWidth={2}
                        />
                      ))}
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "8px", fontSize: "13px" }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabla detallada */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Comparativa detallada</CardTitle>
              <CardDescription>Todas las métricas lado a lado</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="px-3 py-2 text-left font-semibold text-slate-700">Métrica</th>
                      {compareData.data.map((m, i) => (
                        <th key={m.id} className="px-3 py-2 text-right font-semibold" style={{ color: COLORS[i % COLORS.length] }}>
                          {m.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <CompareRow label="Score total" data={compareData.data.map((m) => ({ value: m.score.total, color: scoreColor(m.score.total), bold: true }))} />
                    <CompareRow label="Nivel de riesgo" data={compareData.data.map((m) => ({ value: m.score.riskLevel, badge: riskColor(m.score.riskLevel) }))} />
                    <CompareRow label="Precio/m²" data={compareData.data.map((m) => ({ value: formatRD$(m.avgPricePerM2) }))} />
                    <CompareRow label="Total obras" data={compareData.data.map((m) => ({ value: formatNumber(m.totalObras) }))} />
                    <CompareRow label="Área total" data={compareData.data.map((m) => ({ value: formatNumber(m.totalAreaM2) + " m²" }))} />
                    <CompareRow label="Obras activas" data={compareData.data.map((m) => ({ value: `${m.pctActive}%` }))} />
                    <CompareRow label="En ejecución" data={compareData.data.map((m) => ({ value: `${m.pctInExecution}%`, highlight: m.pctInExecution === Math.max(...compareData.data.map((x) => x.pctInExecution)) }))} />
                    <CompareRow label="Paralizadas" data={compareData.data.map((m) => ({ value: `${m.pctStopped}%`, highlight: m.pctStopped === Math.min(...compareData.data.map((x) => x.pctStopped)) }))} />
                    <CompareRow label="Culminadas" data={compareData.data.map((m) => ({ value: `${m.pctCompleted}%` }))} />
                    <CompareRow label="% Apartamentos" data={compareData.data.map((m) => ({ value: `${m.pctApartments}%` }))} />
                    <CompareRow label="% Casas" data={compareData.data.map((m) => ({ value: `${m.pctHouses}%` }))} />
                    <CompareRow label="Unidades vendidas" data={compareData.data.map((m) => ({ value: formatNumber(m.soldUnits) }))} />
                    <CompareRow label="Oferta inmediata" data={compareData.data.map((m) => ({ value: formatNumber(m.immediateOffer), highlight: m.immediateOffer === Math.max(...compareData.data.map((x) => x.immediateOffer)) }))} />
                    <CompareRow label="Oferta futura" data={compareData.data.map((m) => ({ value: formatNumber(m.futureOffer) }))} />
                    <CompareRow label="No comercializables" data={compareData.data.map((m) => ({ value: formatNumber(m.notCommercial) }))} />
                    <CompareRow label="Barrios en municipio" data={compareData.data.map((m) => ({ value: formatNumber(m.barriosCount) }))} />
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-slate-500 flex items-start gap-1.5">
                <TrendingUp className="h-3 w-3 mt-0.5 shrink-0 text-emerald-600" />
                <span>Las celdas destacadas en verde indican el mejor valor en esa métrica (ej. mayor % en ejecución, menor % paralizadas).</span>
              </p>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}

function CompareCard({ municipio: m, color, onRemove }: { municipio: MunicipioData; color: string; onRemove: () => void }) {
  return (
    <Card className="overflow-hidden" style={{ borderTopColor: color, borderTopWidth: "4px" }}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{m.name}</h3>
            <Badge variant="outline" className={`mt-1 text-[10px] ${riskColor(m.score.riskLevel)}`}>
              Riesgo {m.score.riskLevel}
            </Badge>
          </div>
          <button onClick={onRemove} className="text-slate-400 hover:text-red-500">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className={`text-5xl font-extrabold ${scoreColor(m.score.total)}`}>{m.score.total}</span>
          <span className="text-sm text-slate-500">/100</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <Stat label="Precio/m²" value={formatRD$(m.avgPricePerM2)} />
          <Stat label="Obras" value={formatNumber(m.totalObras)} />
          <Stat label="Área total" value={`${formatNumber(m.totalAreaM2)} m²`} />
          <Stat label="En ejecución" value={`${m.pctInExecution}%`} />
          <Stat label="Paralizadas" value={`${m.pctStopped}%`} />
          <Stat label="Oferta inmediata" value={formatNumber(m.immediateOffer)} />
        </div>

        <div className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
          <strong className="text-slate-900">💡 {m.score.expectedReturn}</strong>
          <p className="mt-1">{m.score.recommendation}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="font-semibold text-slate-900 text-sm">{value}</div>
    </div>
  )
}

function WinnerChip({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-lg border border-emerald-200 bg-white p-3 text-center">
      <div className="text-xl">{icon}</div>
      <div className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="text-sm font-bold text-slate-900 truncate" title={value}>{value}</div>
    </div>
  )
}

function CompareRow({ label, data }: { label: string; data: Array<{ value: string | number; color?: string; bold?: boolean; badge?: string; highlight?: boolean }> }) {
  return (
    <tr>
      <td className="px-3 py-2.5 text-slate-600">{label}</td>
      {data.map((d, i) => (
        <td key={i} className="px-3 py-2.5 text-right">
          {d.badge ? (
            <Badge variant="outline" className={`text-[10px] ${d.badge}`}>{d.value}</Badge>
          ) : (
            <span className={`${d.bold ? "font-bold text-lg" : "font-medium"} ${d.color || "text-slate-900"} ${d.highlight ? "bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded" : ""}`}>
              {d.value}
            </span>
          )}
        </td>
      ))}
    </tr>
  )
}

function EmptyState() {
  return (
    <Card className="border-dashed">
      <CardContent className="py-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <Scale className="h-8 w-8" />
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900">Selecciona municipios para comparar</h3>
        <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
          Usa el selector de arriba para añadir hasta 3 municipios y ver una comparación detallada con gráficos y métricas clave.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Ideal para decidir dónde invertir según tu perfil</span>
        </div>
      </CardContent>
    </Card>
  )
}

// Helper for short names
function shortName(name: string): string {
  return name
    .replace("Santo Domingo de Guzmán", "SD Guzmán")
    .replace("Santo Domingo ", "SD ")
    .replace("San Antonio de Guerra", "San Antonio")
}
