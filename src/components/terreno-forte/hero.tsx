"use client"

import { TrendingUp, MapPin, Sparkles, ArrowDown, Scale } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatNumber, formatRD$ } from "@/lib/types"

interface HeroProps {
  totalObras: number
  totalAreaM2: number
  avgPriceM2: number
  totalMunicipios: number
  onNavigate: (section: string) => void
}

export function Hero({ totalObras, totalAreaM2, avgPriceM2, totalMunicipios, onNavigate }: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-950 text-white">
      {/* Decorative grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      {/* Glow effects */}
      <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-300 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Datos oficiales ROE 2025-2 · Oficina Nacional de Estadística (ONE)
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Compara terrenos y
            <span className="block bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-400 bg-clip-text text-transparent">
              decide dónde invertir
            </span>
          </h1>

          <p className="mt-6 text-base text-slate-300 sm:text-lg lg:text-xl">
            Plataforma de análisis inmobiliario de la <strong className="text-white">Región Metropolitana</strong> de República Dominicana.
            Compara municipios y barrios por precio, actividad de obras y potencial de inversión.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              onClick={() => onNavigate("comparador")}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 sm:w-auto"
            >
              <Scale className="mr-2 h-5 w-5" />
              Comparar zonas ahora
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => onNavigate("asesor")}
              className="w-full border-emerald-400/30 bg-white/5 text-white hover:bg-white/10 sm:w-auto"
            >
              <Sparkles className="mr-2 h-5 w-5 text-emerald-300" />
              Hablar con el Asesor IA
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div className="mt-16 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          <KpiCard
            label="Obras registradas"
            value={formatNumber(totalObras)}
            icon={<TrendingUp className="h-5 w-5" />}
            accent="emerald"
          />
          <KpiCard
            label="Área total construida"
            value={`${formatNumber(totalAreaM2)} m²`}
            icon={<MapPin className="h-5 w-5" />}
            accent="teal"
          />
          <KpiCard
            label="Precio promedio / m²"
            value={formatRD$(avgPriceM2)}
            icon={<TrendingUp className="h-5 w-5" />}
            accent="emerald"
          />
          <KpiCard
            label="Municipios analizados"
            value={formatNumber(totalMunicipios)}
            icon={<MapPin className="h-5 w-5" />}
            accent="teal"
          />
        </div>

        <div className="mt-12 flex justify-center">
          <button
            onClick={() => onNavigate("dashboard")}
            className="inline-flex flex-col items-center gap-1 text-xs text-slate-400 hover:text-emerald-300 transition-colors"
          >
            <span className="uppercase tracking-widest">Explorar dashboard</span>
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  )
}

function KpiCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string
  value: string
  icon: React.ReactNode
  accent: "emerald" | "teal"
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-md transition-all hover:border-white/20 hover:bg-white/10">
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
            accent === "emerald" ? "bg-emerald-500/20 text-emerald-300" : "bg-teal-500/20 text-teal-300"
          }`}
        >
          {icon}
        </span>
      </div>
      <div className="mt-3 text-2xl font-bold tracking-tight text-white">{value}</div>
      <div className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">{label}</div>
    </div>
  )
}
