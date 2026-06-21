"use client"

import { Building2, ExternalLink, Database, Github } from "lucide-react"

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">TerrenoForte RD</div>
                <div className="text-[10px] uppercase tracking-wider text-emerald-600">Análisis inmobiliario inteligente</div>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              Plataforma de comparación y análisis de inversión inmobiliaria basada en datos oficiales del ROE 2025-2
              de la Oficina Nacional de Estadística (ONE) de República Dominicana.
            </p>
          </div>

          {/* Data source */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">Fuente de datos</h4>
            <div className="mt-3 space-y-2 text-xs text-slate-600">
              <div className="flex items-start gap-2">
                <Database className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-slate-800">Registro de Oferta de Edificaciones (ROE) 2025-2</div>
                  <div className="text-slate-500">Oficina Nacional de Estadística (ONE), República Dominicana</div>
                </div>
              </div>
              <div className="text-slate-500">
                Periodo: Segundo semestre 2025<br />
                Cobertura: Región Metropolitana (8 municipios, 163 barrios)
              </div>
              <a
                href="https://www.one.gob.do"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 hover:underline"
              >
                www.one.gob.do <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Disclaimer */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">Aviso importante</h4>
            <p className="mt-3 text-xs text-slate-600 leading-relaxed">
              Las cifras presentadas son extraídas del informe ROE 2025-2 publicado por la ONE.
              Algunos valores han sido estimados a partir de los gráficos cuando no estaban tabulados explícitamente.
              Este sistema es una herramienta de apoyo a la decisión y <strong>no constituye asesoría financiera formal</strong>.
              Consulta siempre con un profesional certificado antes de tomar decisiones de inversión.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2025 TerrenoForte RD · Análisis basado en datos públicos de la ONE</p>
          <p className="flex items-center gap-1.5">
            Powered by <span className="font-semibold text-slate-700">Z.ai</span> LLM
          </p>
        </div>
      </div>
    </footer>
  )
}
