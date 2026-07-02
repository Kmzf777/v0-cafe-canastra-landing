// lib/attribution.ts
// Captura e persiste a origem da visita (click-ids pagos + UTMs) para o CRM
// distinguir tráfego pago x orgânico e atribuir conversões no Google/Meta Ads.
// Client-side e DEFENSIVO: nunca quebra a página nem o submit dos formulários.

export interface Attribution {
  gclid: string
  fbclid: string
  utm_source: string
  utm_medium: string
  utm_campaign: string
  utm_content: string
  utm_term: string
}

const STORAGE_KEY = "cc_attribution"
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000 // 90 dias

const EMPTY: Attribution = {
  gclid: "",
  fbclid: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
}

// utm_medium que classificam a visita como PAGA.
const PAID_MEDIUMS = new Set([
  "cpc",
  "ppc",
  "paid",
  "paid_social",
  "paidsocial",
  "paid_search",
  "display",
  "cpm",
])

// Trecho do hostname do referrer -> nome canônico da origem orgânica.
const KNOWN_REFERRERS: Array<[string, string]> = [
  ["instagram", "instagram"],
  ["facebook", "facebook"],
  ["google", "google"],
  ["tiktok", "tiktok"],
  ["youtube", "youtube"],
  ["bing", "bing"],
]

interface Stored {
  data: Attribution
  ts: number
}

function readStored(): Stored | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Stored
    if (!parsed || typeof parsed.ts !== "number") return null
    if (!parsed.data || typeof parsed.data !== "object") return null
    if (Date.now() - parsed.ts > MAX_AGE_MS) return null
    return parsed
  } catch {
    return null
  }
}

function writeStored(data: Attribution): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, ts: Date.now() }))
  } catch {
    // modo privado / storage cheio: ignora silenciosamente
  }
}

function parseUrl(): { data: Attribution; hasParams: boolean } {
  const data: Attribution = { ...EMPTY }
  let hasParams = false
  try {
    const params = new URLSearchParams(window.location.search)
    const keys: (keyof Attribution)[] = [
      "gclid",
      "fbclid",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
    ]
    for (const key of keys) {
      const value = params.get(key)
      if (value) {
        data[key] = value
        hasParams = true
      }
    }
  } catch {
    // ignora
  }
  return { data, hasParams }
}

function referrerSource(): string {
  try {
    if (!document.referrer) return ""
    const host = new URL(document.referrer).hostname
    if (host === window.location.hostname) return "" // navegação interna
    for (const [needle, name] of KNOWN_REFERRERS) {
      if (host.includes(needle)) return name
    }
  } catch {
    // ignora
  }
  return ""
}

// Chamar no carregamento de QUALQUER página (via <AttributionTracker/> no layout).
export function captureAttribution(): void {
  try {
    const { data, hasParams } = parseUrl()

    // Last-touch: uma visita marcada (com qualquer parâmetro) sobrescreve o armazenado.
    if (hasParams) {
      writeStored(data)
      return
    }

    // URL sem parâmetros: NÃO apaga o que já existe (navegar entre páginas não zera).
    if (readStored()) return

    // Primeiro toque sem UTM: tenta derivar origem orgânica do referrer externo conhecido.
    // Não sobrescreve UTM real porque só roda quando não há nada armazenado.
    const src = referrerSource()
    if (src) {
      writeStored({ ...EMPTY, utm_source: src, utm_medium: "referral" })
    }
  } catch {
    // nunca quebra a página
  }
}

export function getAttribution(): Attribution {
  const stored = readStored()
  return stored ? { ...EMPTY, ...stored.data } : { ...EMPTY }
}

export function getTrafficType(): "paid" | "organic" {
  const a = getAttribution()
  if (a.gclid || a.fbclid) return "paid"
  if (PAID_MEDIUMS.has(a.utm_medium.toLowerCase())) return "paid"
  return "organic"
}

// Campos de atribuição prontos para mesclar no payload do webhook.
// Todos default "" — nunca omitir campos (contrato do CRM).
export function getAttributionPayload(): Attribution & { traffic_type: "paid" | "organic" } {
  const a = getAttribution()
  const traffic_type: "paid" | "organic" =
    a.gclid || a.fbclid || PAID_MEDIUMS.has(a.utm_medium.toLowerCase()) ? "paid" : "organic"
  return { ...a, traffic_type }
}
