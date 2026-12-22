import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Café Especial no Atacado para Empório e Revenda | Canastra",
  description:
    "Café especial de 84 pontos direto da Serra da Canastra para empórios, mercearias, cafeterias e revenda. Primeiro pedido a partir de R$ 500.",
}

export default function CafeAtacadoLayout({ children }: { children: React.ReactNode }) {
  return children
}
