"use client"

import { useEffect, useState } from "react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, RadialBarChart, RadialBar,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Building2, MapPin, DollarSign, Activity, TrendingDown, TrendingUp } from "lucide-react"
import type { MunicipioData, OverviewData, PriceRangeData } from "@/lib/types"
import { formatNumber, formatRD$, formatM2 } from "@/lib/types"

const PIE_COLORS = ["#10b981", "#14b8a6", "#f59e0b", "#f97316", "#ef4444", "#64748b"]

interface DashboardProps {
  profile: string
}

export function Dashboard({ profile }: DashboardProps) {
  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [municipios, setMunicipios] = useState<MunicipioData[]>([])
  const [priceRanges, setPriceRanges] = useState<PriceRangeData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [ov, mu, pr] = await Promise.all([
        fetch("/api/overview").then((r) => r.json()),
        fetch(`/api/municipios?profile=${profile}`).then((r) => r.json()),
        fetch("/api/price-ranges").then((r) => r.json()),
      ])
      setOverview(ov.data)
      setMunicipios(mu.data)
      setPriceRanges(pr.data)
      setLoading(false)
    }
    load()
  }, [profile])

  if (loading || !overview) {
    return <DashboardSkeleton />
  }

  // Datos para gráfico de precios por municipio
  const priceData = municipios
    .filter((m) => m.avgPricePerM2 !== null)
    .map((m) => ({
      name: shortName(m.name),
      fullName: m.name,
      precio: m.avgPricePerM2,
      score: m.score.total,
    }))
    .sort((a, b) => (b.precio ?? 0) - (a.precio ?? 0))

  // Datos para gráfico de estado de obras (promedio regional)
  const stateData = [
    { name: "En Ejecución", value: overview.avgPctInExecution, color: "#10b981" },
    { name: "Paralizadas", value: overview.avgPctStopped, color: "#ef4444" },
    { name: "Culminadas", value: 14.5, color: "#14b8a6" },
    { name: "En Planos", value: 1.1, color: "#f59e0b" },
    { name: "Abandonadas", value: 3.2, color: "#64748b" },
  ].filter((d) => d.value > 0)

  // Datos para situación de mercado
  const marketData = [
    { name: "Vendidas/Reservadas", value: overview.marketUnits.sold, color: "#10b981" },
    { name: "Oferta Inmediata", value: overview.marketUnits.immediateOffer, color: "#14b8a6" },
    { name: "Oferta Futura", value: overview.marketUnits.futureOffer, color: "#f59e0b" },
    { name: "No Comercializables", value: overview.marketUnits.notCommercial, color: "#64748b" },
  ]

  // Top municipios por score
  const topMunicipios = [...municipios].sort((a, b) => b.score.total - a.score.total).slice(0, 5)

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard
          title="Obras Activas"
          value={formatNumber(overview.totalObras)}
          subtitle={`${overview.avgPctActive}% activas`}
          icon={<Building2 className="h-5 w-5" />}
          accent="emerald"
        />
        <KpiCard
          title="Área Total"
          value={formatM2(overview.totalAreaM2)}
          subtitle={`${overview.totalMunicipios} municipios · ${overview.totalBarrios} barrios`}
          icon={<MapPin className="h-5 w-5" />}
          accent="teal"
        />
        <KpiCard
          title="Precio Promedio/m²"
          value={formatRD$(overview.avgPricePerM2)}
          subtitle={`Top: ${overview.topPriceMunicipio}`}
          icon={<DollarSign className="h-5 w-5" />}
          accent="amber"
        />
        <KpiCard
          title="En Ejecución"
          value={`${overview.avgPctInExecution}%`}
          subtitle={`Paralizadas: ${overview.avgPctStopped}%`}
          icon={<Activity className="h-5 w-5" />}
          accent={overview.avgPctInExecution > 25 ? "emerald" : "amber"}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Precio por m² por municipio */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              Precio promedio por m² de apartamentos
            </CardTitle>
            <CardDescription>
              Comparativa entre municipios de la Región Metropolitana · ROE 2025-2
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priceData} layout="vertical" margin={{ left: 80, right: 30, top: 10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(v) => `RD$${(v / 1000).toFixed(0)}k`}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    stroke="#cbd5e1"
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fill: "#1e293b", fontSize: 13, fontWeight: 500 }}
                    stroke="#cbd5e1"
                    width={80}
                  />
                  <Tooltip
                    formatter={(value: any) => [formatRD$(value), "Precio/m²"]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "13px",
                    }}
                  />
                  <Bar dataKey="precio" radius={[0, 6, 6, 0]} name="Precio/m²">
                    {priceData.map((entry, i) => (
                      <Cell key={i} fill={entry.precio && entry.precio > 100000 ? "#059669" : entry.precio && entry.precio > 60000 ? "#14b8a6" : "#f59e0b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Estado de obras - Pie chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Estado de las obras</CardTitle>
            <CardDescription>Distribución porcentual regional promedio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stateData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {stateData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: any) => `${v}%`}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "13px",
                    }}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Situación de mercado */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Situación de mercado</CardTitle>
            <CardDescription>Unidades de vivienda por categoría</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={marketData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#1e293b", fontSize: 11 }}
                    stroke="#cbd5e1"
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    stroke="#cbd5e1"
                    tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(v: any) => [formatNumber(v) + " unidades", ""]}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "13px",
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {marketData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Top 5 municipios por score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Top 5 municipios · Score de inversión
            </CardTitle>
            <CardDescription>Ranking según perfil "{profile}"</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topMunicipios.map((m, i) => (
                <div
                  key={m.id}
                  className="flex items-center gap-4 rounded-lg border border-slate-200 p-3 transition-colors hover:bg-slate-50"
                >
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    i === 0 ? "bg-amber-100 text-amber-700"
                    : i === 1 ? "bg-slate-100 text-slate-700"
                    : i === 2 ? "bg-orange-100 text-orange-700"
                    : "bg-slate-50 text-slate-500"
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{m.name}</div>
                    <div className="text-xs text-slate-500">
                      {formatRD$(m.avgPricePerM2)}/m² · {formatNumber(m.totalObras)} obras
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className={`text-2xl font-bold ${
                      m.score.total >= 65 ? "text-emerald-600"
                      : m.score.total >= 50 ? "text-teal-600"
                      : m.score.total >= 40 ? "text-amber-600"
                      : "text-orange-600"
                    }`}>
                      {m.score.total}
                    </span>
                    <Badge variant="outline" className={`mt-1 text-[10px] ${
                      m.score.riskLevel === "Bajo" ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : m.score.riskLevel === "Medio" ? "border-amber-200 bg-amber-50 text-amber-700"
                      : "border-red-200 bg-red-50 text-red-700"
                    }`}>
                      Riesgo {m.score.riskLevel}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Distribución de precios */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Distribución por rangos de precio</CardTitle>
            <CardDescription>% de unidades en oferta · ROE 2025-2</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priceRanges} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="range"
                    tick={{ fill: "#1e293b", fontSize: 11 }}
                    stroke="#cbd5e1"
                  />
                  <YAxis
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    stroke="#cbd5e1"
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    formatter={(v: any) => `${v}%`}
                    labelFormatter={(_l, p) => p?.[0]?.payload?.label || ""}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "13px",
                    }}
                  />
                  <Bar dataKey="pctUnits" radius={[6, 6, 0, 0]} name="Unidades %">
                    {priceRanges.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 text-xs text-slate-500 flex items-start gap-2">
              <TrendingDown className="h-4 w-4 mt-0.5 text-amber-500 shrink-0" />
              <span>La oferta se desplaza hacia rangos de mayor valor: 8M-15M pasó de 15.2% a 23.4% vs. ROE 2025-1.</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function shortName(name: string): string {
  return name
    .replace("Santo Domingo ", "SD ")
    .replace("Santo Domingo de Guzmán", "SD Guzmán")
    .replace("San Antonio de Guerra", "San Antonio")
}

function KpiCard({
  title,
  value,
  subtitle,
  icon,
  accent,
}: {
  title: string
  value: string
  subtitle?: string
  icon: React.ReactNode
  accent: "emerald" | "teal" | "amber"
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    teal: "bg-teal-50 text-teal-600",
    amber: "bg-amber-50 text-amber-600",
  }
  return (
    <Card className="overflow-hidden">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
            {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${colors[accent]}`}>
            {icon}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-96" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  )
}
