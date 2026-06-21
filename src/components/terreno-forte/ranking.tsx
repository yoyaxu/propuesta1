"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from "recharts"
import { Crown, TrendingUp, MapPin, Building2, ArrowUp, ArrowDown, Minus } from "lucide-react"
import type { MunicipioData, BarrioData } from "@/lib/types"
import {
  formatNumber, formatRD$, formatM2, scoreColor, scoreBgColor,
  riskColor, categoryColor, categoryLabel,
} from "@/lib/types"
import { PROFILE_LABELS, SCORE_COMPONENT_LABELS, type InvestmentProfile } from "@/lib/investment-score"

interface RankingProps {
  profile: InvestmentProfile
  setProfile: (p: InvestmentProfile) => void
  onAddToCompare: (id: string) => void
  compareIds: string[]
}

export function Ranking({ profile, setProfile, onAddToCompare, compareIds }: RankingProps) {
  const [municipios, setMunicipios] = useState<MunicipioData[]>([])
  const [barrios, setBarrios] = useState<BarrioData[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState("score")
  const [selectedForRadar, setSelectedForRadar] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const [mu, ba] = await Promise.all([
        fetch(`/api/municipios?profile=${profile}&sortBy=${sortBy}`).then((r) => r.json()),
        fetch("/api/barrios?sortBy=obras&limit=50").then((r) => r.json()),
      ])
      if (cancelled) return
      setMunicipios(mu.data)
      setBarrios(ba.data)
      // Solo auto-seleccionar el primero si no hay ninguno seleccionado aún
      setSelectedForRadar((prev) => prev ?? (mu.data.length > 0 ? mu.data[0].id : null))
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [profile, sortBy])

  const selectedMunicipio = municipios.find((m) => m.id === selectedForRadar)
  const radarData = selectedMunicipio
    ? Object.entries(selectedMunicipio.score.grades).map(([key, value]) => ({
        dimension: SCORE_COMPONENT_LABELS[key as keyof typeof SCORE_COMPONENT_LABELS].label,
        value,
        fullMark: 100,
      }))
    : []

  return (
    <div className="space-y-6">
      {/* Profile selector */}
      <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/50 to-teal-50/50">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Perfil de inversión</h3>
              <p className="text-sm text-slate-600">El score se recalcula según tu perfil de riesgo</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PROFILE_LABELS) as InvestmentProfile[]).map((p) => {
                const info = PROFILE_LABELS[p]
                const isActive = profile === p
                return (
                  <button
                    key={p}
                    onClick={() => setProfile(p)}
                    className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                      isActive
                        ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                    }`}
                  >
                    <span className="text-base">{info.icon}</span>
                    {info.label}
                  </button>
                )
              })}
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-500">{PROFILE_LABELS[profile].description}</p>
        </CardContent>
      </Card>

      <Tabs defaultValue="municipios">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="municipios">Municipios ({municipios.length})</TabsTrigger>
          <TabsTrigger value="barrios">Barrios ({barrios.length})</TabsTrigger>
        </TabsList>

        {/* MUNICIPIOS TAB */}
        <TabsContent value="municipios" className="space-y-4">
          {/* Sort controls */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">Ordenar por:</p>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score">Score de inversión</SelectItem>
                <SelectItem value="price-asc">Precio (menor a mayor)</SelectItem>
                <SelectItem value="price-desc">Precio (mayor a menor)</SelectItem>
                <SelectItem value="obras">Cantidad de obras</SelectItem>
                <SelectItem value="area">Área de construcción</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {municipios.map((m, i) => (
                <MunicipioCard
                  key={m.id}
                  municipio={m}
                  rank={i + 1}
                  inCompare={compareIds.includes(m.id)}
                  onAddToCompare={() => onAddToCompare(m.id)}
                  onShowRadar={() => setSelectedForRadar(m.id)}
                  isSelectedRadar={selectedForRadar === m.id}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* BARRIOS TAB */}
        <TabsContent value="barrios" className="space-y-4">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Barrios de la Región Metropolitana</CardTitle>
                <CardDescription>
                  Datos por barrio según ROE 2025-2. Categorías: alto valor, valor medio, emergente, accesible.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="max-h-[700px] overflow-y-auto rounded-lg border border-slate-200">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
                      <tr>
                        <th className="px-4 py-3 text-left font-semibold">Barrio</th>
                        <th className="px-4 py-3 text-left font-semibold">Municipio</th>
                        <th className="px-4 py-3 text-right font-semibold">Obras</th>
                        <th className="px-4 py-3 text-right font-semibold">Área (m²)</th>
                        <th className="px-4 py-3 text-right font-semibold">Precio/m²</th>
                        <th className="px-4 py-3 text-center font-semibold">Categoría</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {barrios.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-slate-900">{b.name}</td>
                          <td className="px-4 py-3 text-slate-600 text-xs">{b.municipioName}</td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {b.totalObras > 0 ? formatNumber(b.totalObras) : "—"}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-xs">
                            {b.totalAreaM2 > 0 ? formatNumber(b.totalAreaM2) : "—"}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums font-medium">
                            {b.avgPricePerM2 ? formatRD$(b.avgPricePerM2) : "N/D"}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Badge variant="outline" className={`text-[10px] ${categoryColor(b.category)}`}>
                              {categoryLabel(b.category)}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Radar chart for selected municipio */}
      {selectedMunicipio && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Radar className="h-5 w-5 text-emerald-600" />
              Análisis detallado: {selectedMunicipio.name}
            </CardTitle>
            <CardDescription>
              Desglose del score de inversión por componente · Perfil: {PROFILE_LABELS[profile].label}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="dimension" tick={{ fill: "#1e293b", fontSize: 12 }} />
                    <PolarRadiusAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                    <Radar
                      name="Score"
                      dataKey="value"
                      stroke="#10b981"
                      fill="#10b981"
                      fillOpacity={0.4}
                      strokeWidth={2}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        fontSize: "13px",
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-slate-200 p-4">
                  <div>
                    <div className="text-3xl font-bold text-slate-900">{selectedMunicipio.score.total}</div>
                    <div className="text-xs uppercase tracking-wider text-slate-500">Score Total</div>
                  </div>
                  <Badge className={`text-sm ${riskColor(selectedMunicipio.score.riskLevel)}`}>
                    Riesgo {selectedMunicipio.score.riskLevel}
                  </Badge>
                </div>
                <div className="space-y-2">
                  {Object.entries(selectedMunicipio.score.grades).map(([key, value]) => {
                    const info = SCORE_COMPONENT_LABELS[key as keyof typeof SCORE_COMPONENT_LABELS]
                    return (
                      <div key={key} className="flex items-center gap-3">
                        <div className="w-32 text-sm font-medium text-slate-700">{info.label}</div>
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${scoreBgColor(value)}`}
                            style={{ width: `${value}%` }}
                          />
                        </div>
                        <div className={`w-10 text-right text-sm font-bold ${scoreColor(value)}`}>{value}</div>
                      </div>
                    )
                  })}
                </div>
                <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  <strong className="text-slate-900">Retorno esperado:</strong> {selectedMunicipio.score.expectedReturn}
                </div>
                <div className="rounded-lg bg-emerald-50 p-3 text-xs text-emerald-800">
                  <strong>💡 Recomendación:</strong> {selectedMunicipio.score.recommendation}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function MunicipioCard({
  municipio: m,
  rank,
  inCompare,
  onAddToCompare,
  onShowRadar,
  isSelectedRadar,
}: {
  municipio: MunicipioData
  rank: number
  inCompare: boolean
  onAddToCompare: () => void
  onShowRadar: () => void
  isSelectedRadar: boolean
}) {
  const crownColor = rank === 1 ? "bg-amber-100 text-amber-700"
    : rank === 2 ? "bg-slate-100 text-slate-700"
    : rank === 3 ? "bg-orange-100 text-orange-700"
    : "bg-slate-50 text-slate-500"

  return (
    <Card className={`overflow-hidden transition-all hover:shadow-md ${isSelectedRadar ? "ring-2 ring-emerald-500" : ""}`}>
      <CardContent className="pt-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: rank + name + key stats */}
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${crownColor}`}>
              {rank === 1 ? <Crown className="h-5 w-5" /> : rank}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-slate-900">{m.name}</h3>
                <Badge variant="outline" className={`text-[10px] ${riskColor(m.score.riskLevel)}`}>
                  Riesgo {m.score.riskLevel}
                </Badge>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <Building2 className="h-3 w-3" /> {formatNumber(m.totalObras)} obras
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {formatM2(m.totalAreaM2)}
                </span>
                <span className="flex items-center gap-1 font-medium text-slate-800">
                  <DollarIcon /> {formatRD$(m.avgPricePerM2)}/m²
                </span>
                <span className="flex items-center gap-1">
                  <ActivityIcon pct={m.pctInExecution} /> {m.pctInExecution}% en ejecución
                </span>
              </div>
            </div>
          </div>

          {/* Right: score + actions */}
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className={`text-4xl font-extrabold leading-none ${scoreColor(m.score.total)}`}>
                {m.score.total}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-500">/100 score</div>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                size="sm"
                variant={isSelectedRadar ? "default" : "outline"}
                onClick={onShowRadar}
                className={isSelectedRadar ? "bg-emerald-600 hover:bg-emerald-700" : ""}
              >
                <Radar className="mr-1 h-3.5 w-3.5" />
                {isSelectedRadar ? "Seleccionado" : "Ver detalle"}
              </Button>
              <Button
                size="sm"
                variant={inCompare ? "secondary" : "outline"}
                onClick={onAddToCompare}
                disabled={inCompare}
                className={inCompare ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}
              >
                {inCompare ? "✓ En comparador" : "+ Comparar"}
              </Button>
            </div>
          </div>
        </div>

        {/* Score breakdown bar */}
        <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {Object.entries(m.score.grades).map(([key, val]) => {
            const info = SCORE_COMPONENT_LABELS[key as keyof typeof SCORE_COMPONENT_LABELS]
            return (
              <div key={key} className="rounded-md border border-slate-100 bg-slate-50 p-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 truncate">{info.label}</div>
                <div className={`text-base font-bold ${scoreColor(val)}`}>{val}</div>
                <div className="mt-1 h-1 rounded-full bg-slate-200 overflow-hidden">
                  <div className={`h-full ${scoreBgColor(val)}`} style={{ width: `${val}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function DollarIcon() {
  return <span className="text-emerald-600 font-bold">$</span>
}

function ActivityIcon({ pct }: { pct: number }) {
  if (pct >= 30) return <ArrowUp className="h-3 w-3 text-emerald-600" />
  if (pct >= 20) return <Minus className="h-3 w-3 text-amber-500" />
  return <ArrowDown className="h-3 w-3 text-red-500" />
}
