"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Cookie } from "lucide-react"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "cookie-consent"

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) setVisible(true)
    } catch {
      // localStorage indisponível (modo privado): fail-open informativo
      setVisible(true)
    }
  }, [])

  // Com o chat aberto o aviso cobria o campo de digitar no celular: some e volta quando o chat fecha
  useEffect(() => {
    const onChatVisibility = (e: Event) => setChatOpen(Boolean((e as CustomEvent<boolean>).detail))
    window.addEventListener("chat-visibility", onChatVisibility)
    return () => window.removeEventListener("chat-visibility", onChatVisibility)
  }, [])

  const decide = (value: "accepted" | "rejected") => {
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // ignora falha de escrita
    }
    setVisible(false)
  }

  if (!visible || chatOpen) return null

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed bottom-4 left-4 right-4 z-[100] max-w-md rounded-2xl bg-gray-900 p-6 text-white shadow-2xl sm:right-auto"
    >
      <div className="mb-4 flex items-start gap-3">
        <Cookie className="mt-0.5 h-6 w-6 flex-shrink-0 text-orange-400" />
        <p className="text-sm leading-relaxed text-gray-200">
          Valorizamos sua privacidade. Utilizamos cookies para aprimorar sua
          experiência de navegação, exibir anúncios ou conteúdo personalizado e
          analisar nosso tráfego. Ao clicar em &ldquo;Aceitar todos&rdquo;, você
          concorda com nosso uso de cookies.{" "}
          <Link
            href="/politica-de-privacidade"
            className="underline underline-offset-2 hover:text-white"
          >
            Saber mais
          </Link>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={() => decide("accepted")}
          className="flex-1 bg-orange-500 text-white hover:bg-orange-600"
        >
          Aceitar todos
        </Button>
        <Button
          onClick={() => decide("rejected")}
          variant="ghost"
          className="text-gray-300 hover:bg-gray-800 hover:text-white"
        >
          Rejeitar
        </Button>
      </div>
    </div>
  )
}
