import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import "./gourmet.css"

// As duas letras da loja cafecanastra.com (tema M5), que saem do pacote: a sem serifa larga do "ESPECIAL"
// (Archivo no eixo de largura) e a condensada do "CLÁSSICO/250g" (Big Shoulders).
// Arquivos locais (os mesmos do tema da loja): o build não depende do Google Fonts.
const cond = localFont({ src: "./fontes/big-shoulders-var.woff2", weight: "600 800", variable: "--cg-cond", display: "swap" })
const texto = localFont({
  src: "./fontes/archivo-var.woff2",
  weight: "100 900",
  variable: "--cg-texto",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
})

export const metadata: Metadata = {
  title: "Café gourmet para revenda no atacado | Néctar de Minas, torrado pela Café Canastra",
  description:
    "Café gourmet Néctar de Minas para empórios, mercearias e cafeterias: 100% arábica, torra escura, em grãos 1 kg ou moído 500 g. Direto da torrefação, com nota fiscal. Primeiro pedido a partir de R$ 500.",
}

export default function CafeGourmetLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${cond.variable} ${texto.variable}`}>{children}</div>
}
