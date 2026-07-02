"use client"

import { useEffect } from "react"
import { captureAttribution } from "@/lib/attribution"

// Sem UI. Roda a captura de atribuição uma vez por carregamento de página.
// Montado no layout raiz para cobrir todas as rotas.
export default function AttributionTracker() {
  useEffect(() => {
    captureAttribution()
  }, [])
  return null
}
