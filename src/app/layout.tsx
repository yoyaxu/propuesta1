import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TerrenoForte RD · Comparador y Análisis de Inversión Inmobiliaria",
  description: "Compara terrenos y propiedades en la Región Metropolitana de República Dominicana. Datos oficiales del ROE 2025-2 de la Oficina Nacional de Estadística (ONE). Score de inversión inteligente y asesor IA personalizado.",
  keywords: ["inmobiliaria", "República Dominicana", "ROE 2025-2", "inversión", "terrenos", "comparador", "ONE", "Santo Domingo", "apartamentos"],
  authors: [{ name: "TerrenoForte RD" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "TerrenoForte RD · Análisis Inmobiliario Inteligente",
    description: "Compara municipios y barrios de la Región Metropolitana. Decide dónde comprar o invertir con datos oficiales del ROE 2025-2.",
    url: "https://chat.z.ai",
    siteName: "TerrenoForte RD",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TerrenoForte RD",
    description: "Comparador inmobiliario basado en datos oficiales de la ONE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
