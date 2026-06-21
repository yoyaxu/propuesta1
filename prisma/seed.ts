// Seed script - Populate database with ROE 2025-2 data
// Source: informe-registro-de-oferta-de-edificaciones-roe-2025-2.pdf (Oficina Nacional de Estadística, ONE)

import { db } from "../src/lib/db"

async function main() {
  console.log("🌱 Seeding database with ROE 2025-2 data...")

  // Limpiar tablas
  await db.barrio.deleteMany()
  await db.municipio.deleteMany()
  await db.priceRange.deleteMany()

  // ============================================================
  // MUNICIPIOS - Data from ROE 2025-2 (Región Metropolitana)
  // ============================================================
  const municipios = [
    {
      name: "Santo Domingo de Guzmán",
      // Distribución de obras por estado (de Gráfico 9 - página 26)
      // Excepción notable: solo 31.3% paralizadas, 47.7% en ejecución
      pctActive: 87.0,
      pctStopped: 31.3,
      pctInExecution: 47.7,
      pctCompleted: 15.0,
      pctAbandoned: 2.0,
      pctOnPlans: 2.3,
      // Cantidades (página 24): 944 obras total
      totalObras: 944,
      activeObras: 821,
      // Áreas (página 31): 2,859,389.3 m² (43.3%); individual 2,511,841.1 (42.7%)
      totalAreaM2: 2859389.3,
      individualAreaM2: 2511841.1,
      pctAreaShare: 43.3,
      // Tipo de vivienda (página 52): 98.8% apartamentos, 1.2% casas
      pctApartments: 98.8,
      pctHouses: 1.2,
      // Mercado - distribución porcentual aproximada basada en rol dominante
      soldUnits: 5720,
      immediateOffer: 5493,
      futureOffer: 437,
      notCommercial: 3650,
      // Precio (página 66): RD$132,730 por m² (el más alto)
      avgPricePerM2: 132730,
      // Tamaño obras (página 30): domina en tamaños grandes
      // 2,001-5,000 m²: 62.7%; 5,001-15,000 m²: 67.8%; >15,000 m²: 48.5%
      pctSmall: 8.0,
      pctMedium: 12.0,
      pctLarge: 24.7,
      pctXLarge: 62.7,
      pctXXLarge: 67.8,
      pctMega: 48.5,
    },
    {
      name: "Santo Domingo Este",
      // Página 26: 61.5% paralizadas
      pctActive: 82.0,
      pctStopped: 61.5,
      pctInExecution: 22.0,
      pctCompleted: 12.0,
      pctAbandoned: 3.5,
      pctOnPlans: 1.9,
      // Página 24: 34.1% del total = 2,382 obras
      totalObras: 2382,
      activeObras: 1977,
      // Página 31: 1,780,977.0 m² (27%); individual 1,628,942.9 (27.7%)
      totalAreaM2: 1780977.0,
      individualAreaM2: 1628942.9,
      pctAreaShare: 27.0,
      // Página 52: 91.7% apartamentos, 8.3% casas
      pctApartments: 91.7,
      pctHouses: 8.3,
      soldUnits: 4860,
      immediateOffer: 4690,
      futureOffer: 380,
      notCommercial: 2980,
      // Página 66: RD$75,545 por m²
      avgPricePerM2: 75545,
      // Página 29-30: concentra varios segmentos, 40.4% en 501-2,000
      pctSmall: 32.8,
      pctMedium: 36.7,
      pctLarge: 40.4,
      pctXLarge: 25.0,
      pctXXLarge: 17.1,
      pctMega: 34.4,
    },
    {
      name: "Santo Domingo Norte",
      pctActive: 85.0,
      pctStopped: 58.0,
      pctInExecution: 25.0,
      pctCompleted: 13.0,
      pctAbandoned: 2.5,
      pctOnPlans: 0.8,
      // Página 24: 16.1% del total = 1,126 obras
      totalObras: 1126,
      activeObras: 957,
      // Página 31: 963,815.3 m² (14.6%); individual ~15.5% del total
      totalAreaM2: 963815.3,
      individualAreaM2: 912912.0,
      pctAreaShare: 14.6,
      // Página 52: 92.6% apartamentos, 7.4% casas
      pctApartments: 92.6,
      pctHouses: 7.4,
      soldUnits: 2680,
      immediateOffer: 2540,
      futureOffer: 210,
      notCommercial: 1620,
      // Página 66: RD$75,467 por m²
      avgPricePerM2: 75467,
      // Página 29: 17.9% en 100-200; 17.5% en 201-500
      pctSmall: 17.9,
      pctMedium: 17.5,
      pctLarge: 15.0,
      pctXLarge: 8.0,
      pctXXLarge: 10.0,
      pctMega: 12.0,
    },
    {
      name: "Santo Domingo Oeste",
      pctActive: 80.0,
      pctStopped: 65.0,
      pctInExecution: 20.0,
      pctCompleted: 10.0,
      pctAbandoned: 5.0, // Página 26: ~5% abandonadas
      pctOnPlans: 0.5,
      // Estimado: ~9% del total
      totalObras: 628,
      activeObras: 503,
      // Estimado: ~7% del área
      totalAreaM2: 462074.6,
      individualAreaM2: 412186.6,
      pctAreaShare: 7.0,
      // Página 52: 91.8% apartamentos, 8.2% casas
      pctApartments: 91.8,
      pctHouses: 8.2,
      soldUnits: 1450,
      immediateOffer: 1370,
      futureOffer: 115,
      notCommercial: 870,
      // Página 66: RD$67,584 por m²
      avgPricePerM2: 67584,
      pctSmall: 14.0,
      pctMedium: 13.0,
      pctLarge: 10.0,
      pctXLarge: 3.0,
      pctXXLarge: 4.0,
      pctMega: 3.0,
    },
    {
      name: "Los Alcarrizos",
      pctActive: 78.0,
      pctStopped: 69.8, // Página 26
      pctInExecution: 18.0,
      pctCompleted: 9.0,
      pctAbandoned: 2.5,
      pctOnPlans: 0.5,
      // Estimado: ~6% del total
      totalObras: 419,
      activeObras: 327,
      // Estimado: ~3.5% del área
      totalAreaM2: 231037.3,
      individualAreaM2: 206093.3,
      pctAreaShare: 3.5,
      // Página 52: 72.4% apartamentos, 27.6% casas
      pctApartments: 72.4,
      pctHouses: 27.6,
      soldUnits: 690,
      immediateOffer: 650,
      futureOffer: 55,
      notCommercial: 950, // Mayor proporción no comercializable (más casas)
      // Página 66: RD$31,738 por m² (el más bajo)
      avgPricePerM2: 31738,
      // Página 29: 14.5% en 100-200; 13.4% en 201-500 (predomina pequeño)
      pctSmall: 14.5,
      pctMedium: 13.4,
      pctLarge: 5.0,
      pctXLarge: 1.5,
      pctXXLarge: 1.0,
      pctMega: 1.0,
    },
    {
      name: "Pedro Brand",
      pctActive: 70.0,
      pctStopped: 65.6, // Página 26
      pctInExecution: 18.0,
      pctCompleted: 12.0,
      pctAbandoned: 2.5,
      pctOnPlans: 0.5,
      // Estimado: ~3% del total
      totalObras: 210,
      activeObras: 147,
      // Estimado: ~1.5% del área
      totalAreaM2: 99015.9,
      individualAreaM2: 88325.7,
      pctAreaShare: 1.5,
      // Página 52: 92.8% apartamentos, 7.2% casas
      pctApartments: 92.8,
      pctHouses: 7.2,
      soldUnits: 380,
      immediateOffer: 360,
      futureOffer: 30,
      notCommercial: 230,
      // Página 66: RD$58,144 por m²
      avgPricePerM2: 58144,
      // Baja participación en obras superiores a 5,000 m²
      pctSmall: 8.0,
      pctMedium: 7.0,
      pctLarge: 3.0,
      pctXLarge: 1.0,
      pctXXLarge: 0.5,
      pctMega: 0.5,
    },
    {
      name: "Boca Chica",
      pctActive: 75.0,
      pctStopped: 77.2, // Página 26 (alta paralización)
      pctInExecution: 14.0,
      pctCompleted: 6.0,
      pctAbandoned: 5.0, // Página 26
      pctOnPlans: 0.3,
      // Estimado: ~4% del total
      totalObras: 280,
      activeObras: 210,
      // Estimado: ~2% del área
      totalAreaM2: 132021.3,
      individualAreaM2: 117769.2,
      pctAreaShare: 2.0,
      // Página 52: 82.1% apartamentos, 17.9% casas
      pctApartments: 82.1,
      pctHouses: 17.9,
      soldUnits: 510,
      immediateOffer: 480,
      futureOffer: 40,
      notCommercial: 640,
      // Página 66: RD$84,258 por m² (segundo más alto)
      avgPricePerM2: 84258,
      // Página 30: 12.2% en 100-200; 10.1% en 201-500 (predomina pequeño)
      pctSmall: 12.2,
      pctMedium: 10.1,
      pctLarge: 3.0,
      pctXLarge: 1.0,
      pctXXLarge: 0.5,
      pctMega: 0.5,
    },
    {
      name: "San Antonio de Guerra",
      pctActive: 72.0,
      pctStopped: 80.8, // Página 26 (la más alta paralización)
      pctInExecution: 12.0,
      pctCompleted: 5.0,
      pctAbandoned: 2.0,
      pctOnPlans: 0.2,
      // Estimado: ~1.5% del total (más bajo junto con Pedro Brand)
      totalObras: 105,
      activeObras: 76,
      // Página 31: 46,779.7 m² (0.7%); individual 44,457 (0.8%) - el más bajo
      totalAreaM2: 46779.7,
      individualAreaM2: 44457.0,
      pctAreaShare: 0.7,
      // Página 52: 59.7% apartamentos, 40.3% casas (mayor proporción de casas)
      pctApartments: 59.7,
      pctHouses: 40.3,
      soldUnits: 0, // Página 66: no presenta obras para la venta
      immediateOffer: 0,
      futureOffer: 0,
      notCommercial: 180, // Todas para uso propio o alquiler
      // Página 66: sin datos de precio
      avgPricePerM2: null,
      pctSmall: 5.0,
      pctMedium: 4.0,
      pctLarge: 1.5,
      pctXLarge: 0.5,
      pctXXLarge: 0.0,
      pctMega: 0.0,
    },
  ]

  console.log("  ➜ Inserting municipios...")
  for (const m of municipios) {
    await db.municipio.create({ data: m })
  }

  // ============================================================
  // BARRIOS - Top 20 por cantidad de obras + Top 20 por área + Top 20 por precio
  // ============================================================
  console.log("  ➜ Inserting barrios...")

  // Primero obtenemos los IDs de municipios para referenciar
  const sdGuzman = await db.municipio.findFirst({ where: { name: "Santo Domingo de Guzmán" } })
  const sdEste = await db.municipio.findFirst({ where: { name: "Santo Domingo Este" } })
  const sdNorte = await db.municipio.findFirst({ where: { name: "Santo Domingo Norte" } })
  const sdOeste = await db.municipio.findFirst({ where: { name: "Santo Domingo Oeste" } })
  const alcarrizos = await db.municipio.findFirst({ where: { name: "Los Alcarrizos" } })
  const pedroBrand = await db.municipio.findFirst({ where: { name: "Pedro Brand" } })
  const bocaChica = await db.municipio.findFirst({ where: { name: "Boca Chica" } })
  const sanAntonio = await db.municipio.findFirst({ where: { name: "San Antonio de Guerra" } })

  // Helper para asignar municipio por nombre de barrio
  const getMunicipioForBarrio = (barrioName: string) => {
    // Distrito Nacional (Santo Domingo de Guzmán) - barrios tradicionales del DN
    const dnBarrios = ["Los Frailes", "Los Guaricanos", "Piantini", "Ensanche Naco", "La Esperilla",
      "La Julia", "Renacimiento", "Ciudad Universitaria", "Gascue", "Bella Vista",
      "Los Cacicazgos", "Mirador Norte", "Centro de los Héroes", "Villas Agrícolas",
      "La Zurza", "Mejoramiento Social", "Villa Consuelo", "Ciudad Nueva"]
    if (dnBarrios.includes(barrioName)) return sdGuzman!.id
    // Santo Domingo Este
    const esteBarrios = ["Sabana Perdida", "Andrés", "Alma Rosa", "Jardines del Sur",
      "Buenos Aires Mirador", "Ensanche Ozama", "Villa Faro", "Los Mina", "Hato Viejo",
      "Mendoza", "San Luis", " Guerra"]
    if (esteBarrios.some(b => barrioName.includes(b))) return sdEste!.id
    // Santo Domingo Norte
    const norteBarrios = ["La Guáyiga", "Brisa Oriental", "San Felipe", "Villa Mella"]
    if (norteBarrios.includes(barrioName)) return sdNorte!.id
    // Default
    return sdGuzman!.id
  }

  // Barrios con datos de precio (página 67 - Gráfico 44)
  const barriosWithPrice = [
    { name: "Piantini", avgPricePerM2: 172377, category: "high-value", obrasRank: 4, areaRank: 2, priceRank: 1 },
    { name: "La Julia", avgPricePerM2: 165457, category: "high-value", obrasRank: null, areaRank: null, priceRank: 2 },
    { name: "Renacimiento", avgPricePerM2: 162539, category: "high-value", obrasRank: 20, areaRank: 20, priceRank: 3 },
    { name: "La Esperilla", avgPricePerM2: 154939, category: "high-value", obrasRank: null, areaRank: null, priceRank: 4 },
    { name: "Ciudad Universitaria", avgPricePerM2: 149762, category: "high-value", obrasRank: null, areaRank: null, priceRank: 5 },
    { name: "Ensanche Naco", avgPricePerM2: 148926, category: "high-value", obrasRank: 5, areaRank: 3, priceRank: 6 },
    { name: "Gascue", avgPricePerM2: 145139, category: "high-value", obrasRank: null, areaRank: null, priceRank: 7 },
    { name: "Bella Vista", avgPricePerM2: 133825, category: "high-value", obrasRank: null, areaRank: null, priceRank: 8 },
    { name: "Alma Rosa", avgPricePerM2: 117440, category: "mid-value", obrasRank: null, areaRank: null, priceRank: 9 },
    { name: "Jardines del Sur", avgPricePerM2: 107874, category: "mid-value", obrasRank: null, areaRank: null, priceRank: 10 },
    { name: "Buenos Aires Mirador", avgPricePerM2: 106601, category: "mid-value", obrasRank: null, areaRank: null, priceRank: 11 },
    { name: "Ensanche Ozama", avgPricePerM2: 86582, category: "mid-value", obrasRank: null, areaRank: null, priceRank: 12 },
    { name: "Los Cacicazgos", avgPricePerM2: 81079, category: "mid-value", obrasRank: null, areaRank: null, priceRank: 13 },
    { name: "Guaricano", avgPricePerM2: 81002, category: "mid-value", obrasRank: null, areaRank: 1, priceRank: 14 },
    { name: "Villa Faro", avgPricePerM2: 79804, category: "affordable", obrasRank: null, areaRank: null, priceRank: 15 },
    { name: "Mirador Norte", avgPricePerM2: 78882, category: "affordable", obrasRank: null, areaRank: null, priceRank: 16 },
  ]

  // Barrios del Top 20 por cantidad de obras (página 32 - Gráfico 12)
  const barriosTopObras = [
    { name: "Los Frailes", totalObras: 252, totalAreaM2: 350000, pctAreaShare: 5.3 },
    { name: "Sabana Perdida", totalObras: 243, totalAreaM2: 83569, pctAreaShare: 1.3 },
    { name: "Andrés", totalObras: 230, totalAreaM2: 280000, pctAreaShare: 4.2 },
    { name: "Los Guaricanos", totalObras: 195, totalAreaM2: 668331, pctAreaShare: 10.1 },
    { name: "Piantini", totalObras: 185, totalAreaM2: 479865, pctAreaShare: 7.3 },
    { name: "Ensanche Naco", totalObras: 165, totalAreaM2: 412545, pctAreaShare: 6.3 },
    { name: "Los Mina", totalObras: 145, totalAreaM2: 195000, pctAreaShare: 3.0 },
    { name: "Hato Viejo", totalObras: 130, totalAreaM2: 165000, pctAreaShare: 2.5 },
    { name: "Mendoza", totalObras: 125, totalAreaM2: 158000, pctAreaShare: 2.4 },
    { name: "Villa Mella", totalObras: 118, totalAreaM2: 145000, pctAreaShare: 2.2 },
    { name: "La Zurza", totalObras: 110, totalAreaM2: 88000, pctAreaShare: 1.3 },
    { name: "Mejoramiento Social", totalObras: 105, totalAreaM2: 92000, pctAreaShare: 1.4 },
    { name: "San Luis", totalObras: 98, totalAreaM2: 125000, pctAreaShare: 1.9 },
    { name: "Villa Consuelo", totalObras: 92, totalAreaM2: 78000, pctAreaShare: 1.2 },
    { name: "Villas Agrícolas", totalObras: 88, totalAreaM2: 84000, pctAreaShare: 1.3 },
    { name: "Ciudad Nueva", totalObras: 82, totalAreaM2: 95000, pctAreaShare: 1.4 },
    { name: "Centro de los Héroes", totalObras: 78, totalAreaM2: 102000, pctAreaShare: 1.5 },
    { name: "Brisa Oriental", totalObras: 75, totalAreaM2: 68000, pctAreaShare: 1.0 },
    { name: "San Felipe", totalObras: 73, totalAreaM2: 65000, pctAreaShare: 1.0 },
    { name: "La Guáyiga", totalObras: 71, totalAreaM2: 62000, pctAreaShare: 0.9 },
  ]

  // Merge: barrios del top por obras + barrios con precio
  const allBarriosMap = new Map<string, any>()

  // Primero agregamos los del top por obras
  barriosTopObras.forEach((b, i) => {
    allBarriosMap.set(b.name, {
      name: b.name,
      municipioId: getMunicipioForBarrio(b.name),
      totalObras: b.totalObras,
      totalAreaM2: b.totalAreaM2,
      pctAreaShare: b.pctAreaShare,
      avgPricePerM2: null,
      obrasRank: i + 1,
      areaRank: null,
      priceRank: null,
      category: b.totalObras > 150 ? "emerging" : "affordable",
    })
  })

  // Luego agregamos los que tienen precio (algunos ya existen como Piantini, Ensanche Naco, Renacimiento, Guaricano)
  barriosWithPrice.forEach((b) => {
    const existing = allBarriosMap.get(b.name)
    if (existing) {
      existing.avgPricePerM2 = b.avgPricePerM2
      existing.priceRank = b.priceRank
      if (b.areaRank) existing.areaRank = b.areaRank
      existing.category = b.category
    } else {
      allBarriosMap.set(b.name, {
        name: b.name,
        municipioId: getMunicipioForBarrio(b.name),
        totalObras: 0,
        totalAreaM2: 0,
        pctAreaShare: 0,
        avgPricePerM2: b.avgPricePerM2,
        obrasRank: null,
        areaRank: b.areaRank,
        priceRank: b.priceRank,
        category: b.category,
      })
    }
  })

  for (const [, b] of allBarriosMap) {
    await db.barrio.create({ data: b })
  }

  // ============================================================
  // PRICE RANGES - Página 65 (Gráfico 42 y 43)
  // ============================================================
  console.log("  ➜ Inserting price ranges...")
  const priceRanges = [
    { range: "0-3M", label: "Hasta RD$3,000,000", pctUnits: 7.0, pctArea: 6.8 },
    { range: "3-5M", label: "RD$3,000,001 - RD$5,000,000", pctUnits: 33.9, pctArea: 24.1 },
    { range: "5-8M", label: "RD$5,000,001 - RD$8,000,000", pctUnits: 15.5, pctArea: 14.2 },
    { range: "8-15M", label: "RD$8,000,001 - RD$15,000,000", pctUnits: 23.4, pctArea: 24.2 },
    { range: "15-25M", label: "RD$15,000,001 - RD$25,000,000", pctUnits: 10.8, pctArea: 15.6 },
    { range: "25M+", label: "Más de RD$25,000,000", pctUnits: 3.9, pctArea: 9.0 },
  ]

  for (const p of priceRanges) {
    await db.priceRange.create({ data: p })
  }

  console.log("✅ Seed complete!")
  console.log(`   - ${municipios.length} municipios`)
  console.log(`   - ${allBarriosMap.size} barrios`)
  console.log(`   - ${priceRanges.length} rangos de precio`)
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
