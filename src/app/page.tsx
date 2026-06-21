"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/terreno-forte/header"
import { Hero } from "@/components/terreno-forte/hero"
import { Dashboard } from "@/components/terreno-forte/dashboard"
import { Ranking } from "@/components/terreno-forte/ranking"
import { Comparator } from "@/components/terreno-forte/comparator"
import { AIAdvisor } from "@/components/terreno-forte/ai-advisor"
import { Footer } from "@/components/terreno-forte/footer"
import { useTerrenoForte } from "@/lib/store"
import type { OverviewData } from "@/lib/types"

export default function Home() {
  const { profile, setProfile, compareIds, toggleCompare, clearCompare, activeSection, setActiveSection } = useTerrenoForte()
  const [overview, setOverview] = useState<OverviewData | null>(null)

  useEffect(() => {
    fetch("/api/overview")
      .then((r) => r.json())
      .then((d) => setOverview(d.data))
      .catch((e) => console.error("Error loading overview:", e))
  }, [])

  const handleNavigate = (section: string) => {
    setActiveSection(section)
    // Scroll suave a la sección
    const el = document.getElementById(`section-${section}`)
    if (el) {
      const headerOffset = 80
      const elementPosition = el.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset
      window.scrollTo({ top: offsetPosition, behavior: "smooth" })
    } else {
      // Si no existe el elemento (aún no se renderizó), scroll arriba
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="flex-1">
        {/* Hero siempre visible arriba */}
        {overview && (
          <Hero
            totalObras={overview.totalObras}
            totalAreaM2={overview.totalAreaM2}
            avgPriceM2={overview.avgPricePerM2}
            totalMunicipios={overview.totalMunicipios}
            onNavigate={handleNavigate}
          />
        )}

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          {/* Dashboard section */}
          <section id="section-dashboard" className="scroll-mt-20">
            <SectionHeader
              title="Dashboard inmobiliario"
              subtitle="Visión general del mercado de edificaciones en la Región Metropolitana"
            />
            <Dashboard profile={profile} />
          </section>

          {/* Ranking section */}
          <section id="section-ranking" className="mt-16 scroll-mt-20">
            <SectionHeader
              title="Ranking de inversión"
              subtitle="Comparativa de municipios y barrios por score inteligente"
            />
            <Ranking
              profile={profile}
              setProfile={setProfile}
              onAddToCompare={toggleCompare}
              compareIds={compareIds}
            />
          </section>

          {/* Comparator section */}
          <section id="section-comparador" className="mt-16 scroll-mt-20">
            <SectionHeader
              title="Comparador lado a lado"
              subtitle="Selecciona hasta 3 municipios y compara todas sus métricas"
            />
            <Comparator
              compareIds={compareIds}
              toggleCompare={toggleCompare}
              clearCompare={clearCompare}
              profile={profile}
            />
          </section>

          {/* AI Advisor section */}
          <section id="section-asesor" className="mt-16 scroll-mt-20">
            <SectionHeader
              title="Asesor IA personalizado"
              subtitle="Recibe una recomendación profesional basada en tu perfil y presupuesto"
            />
            <AIAdvisor profile={profile} setProfile={setProfile} />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-6 border-l-4 border-emerald-500 pl-4">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
    </div>
  )
}
