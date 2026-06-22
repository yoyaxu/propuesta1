# TerrenoForte RD 🏗️

Plataforma de comparación y análisis de inversión inmobiliaria basada en datos oficiales del **ROE 2025-2** (Registro de Oferta de Edificaciones) de la Oficina Nacional de Estadística (ONE) de República Dominicana.

## ✨ Características

- **Dashboard inmobiliario** con KPIs globales y gráficos interactivos
- **Ranking de inversión** con score inteligente (6 componentes, 3 perfiles de riesgo)
- **Comparador lado a lado** de hasta 3 municipios con tabla detallada
- **Asesor IA personalizado** que genera recomendaciones basadas en tu perfil y presupuesto

## 📊 Datos

- **8 municipios** de la Región Metropolitana
- **34 barrios** con métricas de obras, área y precios
- **6 rangos de precio** de viviendas en oferta
- Periodo: Segundo semestre 2025
- Fuente: [ONE - ROE 2025-2](https://www.one.gob.do)

## 🛠️ Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS 4** + shadcn/ui (New York)
- **Recharts** para visualizaciones
- **Zustand** para estado global
- **Z.ai LLM SDK** para el asesor IA
- **Prisma + SQLite** (solo para desarrollo local / seed)

## 🚀 Desarrollo local

```bash
# Instalar dependencias
bun install

# Iniciar dev server
bun run dev

# Lint
bun run lint
```

La app se sirve en `http://localhost:3000`.

## 📦 Estructura

```
src/
  app/
    api/              # API routes (overview, municipios, barrios, compare, ai-advisor, price-ranges)
    page.tsx          # Página principal
    layout.tsx
  components/
    terreno-forte/    # Componentes de la app
    ui/               # shadcn/ui components
  data/               # JSON con datos del ROE 2025-2 (serverless-friendly)
  lib/
    data.ts           # Capa de datos (lee JSON)
    investment-score.ts # Algoritmo de score
    types.ts          # Tipos compartidos
    store.ts          # Estado Zustand
prisma/
  schema.prisma       # Schema (referencia para dev local)
  seed.ts             # Seed script (referencia)
```

## 🎯 Score de Inversión

El score (0-100) combina 6 componentes con pesos que varían según el perfil:

| Componente | Descripción |
|---|---|
| Accesibilidad | Precio/m² accesible |
| Actividad | % obras en ejecución |
| Liquidez | Oferta inmediata disponible |
| Escala | Área total desarrollada |
| Estabilidad | % obras activas |
| Comercialización | Tasa de unidades vendidas |

Perfiles: 🛡️ Conservador · ⚖️ Equilibrado · 🚀 Agresivo

## 📝 Licencia

Datos: Oficina Nacional de Estadística (ONE) - República Dominicana
Código: MIT
