"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Skeleton } from "@/components/ui/skeleton"
import { Sparkles, Send, Bot, User, Lightbulb, TrendingUp, AlertTriangle } from "lucide-react"
import ReactMarkdown from "react-markdown"
import { PROFILE_LABELS, type InvestmentProfile } from "@/lib/investment-score"
import { formatRD$, formatNumber } from "@/lib/types"

interface AIAdvisorProps {
  profile: InvestmentProfile
  setProfile: (p: InvestmentProfile) => void
}

interface AdvisorResponse {
  analysis: string
  context: {
    budget: number
    profile: string
    affordableMunicipios: Array<{
      name: string
      avgPricePerM2: number | null
      approxM2: number
      score: number
      riskLevel: string
    }>
  }
}

export function AIAdvisor({ profile, setProfile }: AIAdvisorProps) {
  const [budget, setBudget] = useState(8000000)
  const [propertyType, setPropertyType] = useState<"apartamento" | "casa" | "indistinto">("apartamento")
  const [horizon, setHorizon] = useState<"corto" | "mediano" | "largo">("mediano")
  const [goal, setGoal] = useState<"renta" | "reventa" | "residencia" | "diversificar">("reventa")
  const [additionalContext, setAdditionalContext] = useState("")
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<AdvisorResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit() {
    setLoading(true)
    setError(null)
    setResponse(null)
    try {
      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          budget,
          propertyType,
          horizon,
          goal,
          additionalContext: additionalContext.trim() || undefined,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Error al consultar el asesor")
      }
      const data = await res.json()
      setResponse(data.data)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Intro */}
      <Card className="border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-teal-50/40 to-white">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Asesor IA Inmobiliario</h3>
              <p className="mt-1 text-sm text-slate-600">
                Recibe una recomendación personalizada basada en los datos oficiales del ROE 2025-2 de la Oficina Nacional de Estadística.
                El asesor analiza tu perfil de inversor, presupuesto y objetivos, y compara los 8 municipios y 34 barrios de la Región Metropolitana.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-white">
                  <Bot className="mr-1 h-3 w-3 text-emerald-600" /> Powered by Z.ai LLM
                </Badge>
                <Badge variant="outline" className="bg-white">
                  <Lightbulb className="mr-1 h-3 w-3 text-amber-500" /> 100% basado en datos oficiales
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cuéntanos tu perfil de inversión</CardTitle>
          <CardDescription>Cuanto más preciso seas, mejor será la recomendación</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Profile */}
          <div>
            <Label className="text-sm font-medium">Perfil de riesgo</Label>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(Object.keys(PROFILE_LABELS) as InvestmentProfile[]).map((p) => {
                const info = PROFILE_LABELS[p]
                const isActive = profile === p
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setProfile(p)}
                    className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                      isActive
                        ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-200"
                        : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50"
                    }`}
                  >
                    <span className="text-xl">{info.icon}</span>
                    <div>
                      <div className={`text-sm font-semibold ${isActive ? "text-emerald-700" : "text-slate-900"}`}>{info.label}</div>
                      <div className="text-[11px] text-slate-500 leading-snug">{info.description}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Budget */}
          <div>
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Presupuesto disponible</Label>
              <span className="text-lg font-bold text-emerald-700">{formatRD$(budget)}</span>
            </div>
            <Slider
              value={[budget]}
              onValueChange={(v) => setBudget(v[0])}
              min={1500000}
              max={50000000}
              step={500000}
              className="mt-3"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-500">
              <span>RD$1.5M</span>
              <span>RD$50M+</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[3000000, 5000000, 8000000, 12000000, 20000000].map((b) => (
                <Button
                  key={b}
                  size="sm"
                  variant={budget === b ? "default" : "outline"}
                  onClick={() => setBudget(b)}
                  className={budget === b ? "bg-emerald-600 hover:bg-emerald-700" : ""}
                >
                  {formatRD$(b)}
                </Button>
              ))}
            </div>
          </div>

          {/* Property type + Horizon */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-sm font-medium">Tipo de propiedad</Label>
              <Select value={propertyType} onValueChange={(v) => setPropertyType(v as any)}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apartamento">Apartamento</SelectItem>
                  <SelectItem value="casa">Casa</SelectItem>
                  <SelectItem value="indistinto">Indistinto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium">Horizonte de inversión</Label>
              <Select value={horizon} onValueChange={(v) => setHorizon(v as any)}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="corto">Corto plazo (1-2 años)</SelectItem>
                  <SelectItem value="mediano">Mediano plazo (3-5 años)</SelectItem>
                  <SelectItem value="largo">Largo plazo (6+ años)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Goal */}
          <div>
            <Label className="text-sm font-medium">Objetivo principal</Label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { value: "renta", label: "Generar renta", icon: "💵" },
                { value: "reventa", label: "Reventa (flip)", icon: "🔄" },
                { value: "residencia", label: "Residencia propia", icon: "🏠" },
                { value: "diversificar", label: "Diversificar", icon: "📊" },
              ].map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGoal(g.value as any)}
                  className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-all ${
                    goal === g.value
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50"
                  }`}
                >
                  <span className="text-xl">{g.icon}</span>
                  <span className="text-xs font-medium">{g.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Additional context */}
          <div>
            <Label htmlFor="additional" className="text-sm font-medium">Contexto adicional (opcional)</Label>
            <Input
              id="additional"
              placeholder="Ej: Busco zona con alta Plusvalía, cerca del metro, etc."
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              className="mt-2"
              maxLength={200}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={loading}
            size="lg"
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600"
          >
            {loading ? (
              <>
                <Sparkles className="mr-2 h-4 w-4 animate-pulse" />
                Analizando municipios y barrios...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Generar recomendación personalizada
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-900">Error</h4>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading skeleton */}
      {loading && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-24 w-full" />
          </CardContent>
        </Card>
      )}

      {/* Response */}
      {response && !loading && (
        <>
          {/* Affordable municipios quick view */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
                Tu poder adquisitivo por municipio
              </CardTitle>
              <CardDescription>
                m² aproximados que puedes comprar con {formatRD$(response.context.budget)} (sin financiamiento)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {response.context.affordableMunicipios
                  .sort((a, b) => b.approxM2 - a.approxM2)
                  .map((m) => (
                    <div key={m.name} className="rounded-lg border border-slate-200 p-3 hover:border-emerald-300 transition-colors">
                      <div className="font-semibold text-slate-900">{m.name}</div>
                      <div className="mt-1 text-2xl font-bold text-emerald-600">
                        {formatNumber(m.approxM2)} <span className="text-sm font-normal text-slate-500">m²</span>
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {m.avgPricePerM2 ? `${formatRD$(m.avgPricePerM2)}/m²` : "Sin datos de precio"}
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <Badge variant="outline" className={
                          m.riskLevel === "Bajo" ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : m.riskLevel === "Medio" ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-red-200 bg-red-50 text-red-700"
                        }>
                          {m.riskLevel}
                        </Badge>
                        <span className="font-semibold text-slate-700">Score: {m.score}/100</span>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Analysis */}
          <Card className="border-emerald-200">
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">Análisis del Asesor IA</CardTitle>
                  <CardDescription>Recomendación personalizada basada en ROE 2025-2</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-h2:mt-6 prose-h2:mb-3 prose-h2:text-lg prose-p:text-slate-700 prose-p:leading-relaxed prose-li:text-slate-700 prose-strong:text-slate-900 prose-headings:scroll-mt-20">
                <ReactMarkdown>{response.analysis}</ReactMarkdown>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5" />
                  <span>Generado para: {PROFILE_LABELS[profile as InvestmentProfile].label} · {formatRD$(response.context.budget)} · {propertyType} · {horizon}</span>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  Fuente: ONE ROE 2025-2
                </Badge>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
