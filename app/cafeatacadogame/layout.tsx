import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Café Canastra para revenda | Calcule seu lucro",
  description:
    "Café especial da Serra da Canastra para lojas, empórios, mercados e cafeterias. Veja quanto você ganha por pacote em 3 passos.",
  // Prévia para análise: fora do Google até a página ser ativada.
  robots: { index: false, follow: false },
}

export default function CafeAtacadoLayout({ children }: { children: React.ReactNode }) {
  return children
}
