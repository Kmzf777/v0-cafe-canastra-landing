import type { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Café Canastra para revenda | Calcule seu lucro",
  description:
    "Café especial da Serra da Canastra para lojas, empórios, mercados e cafeterias. Veja quanto você ganha por pacote em 3 passos.",
  // Prévia para análise: fora do Google até a página ser ativada.
  robots: { index: false, follow: false },
}

// Fora do ar desde 05/12/2026 (decisão do Rafael): a calculadora mostra preço provisório,
// preço sugerido de revenda, frete grátis e kit de amostra, que a política B2B não permite.
// Para voltar: mude para true, depois de alinhar lib/atacado/politica.ts à política vigente.
const CALCULADORA_NO_AR = false

export default function CafeAtacadoLayout({ children }: { children: React.ReactNode }) {
  if (!CALCULADORA_NO_AR) notFound()
  return children
}
