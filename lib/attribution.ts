// lib/attribution.ts
// Captura e persiste a origem da visita (click-ids pagos + UTMs completas) para o CRM
// distinguir tráfego pago x orgânico e atribuir conversões no Google/Meta/TikTok/Bing Ads.
// Client-side e DEFENSIVO: nunca quebra a página nem o submit dos formulários.

export interface Attribution {
  // Click-ids de plataformas pagas (injetados automaticamente pelo anúncio).
  gclid: string // Google Ads
  wbraid: string // Google Ads — vem NO LUGAR do gclid em tráfego iOS web-to-web
  gbraid: string // Google Ads — vem NO LUGAR do gclid em tráfego iOS app/YouTube
  fbclid: string // Meta / Facebook
  ctwa_clid: string // Meta Click-to-WhatsApp
  msclkid: string // Microsoft / Bing Ads
  ttclid: string // TikTok Ads
  // UTMs completas (marcação manual dos links orgânicos).
  utm_source: string
  utm_medium: string
  utm_campaign: string
  utm_content: string
  utm_term: string
  // Contexto bruto da chegada (para auditoria/atribuição no CRM).
  landing_url: string // URL completa da 1ª visita marcada, com toda a query string
  referrer: string // document.referrer dessa visita
}

const STORAGE_KEY = "cc_attribution"
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000 // 90 dias

const EMPTY: Attribution = {
  gclid: "",
  wbraid: "",
  gbraid: "",
  fbclid: "",
  ctwa_clid: "",
  msclkid: "",
  ttclid: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
  utm_content: "",
  utm_term: "",
  landing_url: "",
  referrer: "",
}

// Parâmetros lidos da query string da URL (o resto do Attribution é contexto).
const URL_KEYS: (keyof Attribution)[] = [
  "gclid",
  "wbraid",
  "gbraid",
  "fbclid",
  "ctwa_clid",
  "msclkid",
  "ttclid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
]

// Click-ids: a simples presença de qualquer um já classifica a visita como PAGA.
const CLICK_ID_KEYS: (keyof Attribution)[] = [
  "gclid",
  "wbraid",
  "gbraid",
  "fbclid",
  "ctwa_clid",
  "msclkid",
  "ttclid",
]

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
    for (const key of URL_KEYS) {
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

// Anexa o contexto bruto da chegada (URL completa + referrer) ao registro gravado.
function withContext(data: Attribution): Attribution {
  let landing_url = ""
  let referrer = ""
  try {
    landing_url = window.location.href
  } catch {
    // ignora
  }
  try {
    referrer = document.referrer
  } catch {
    // ignora
  }
  return { ...data, landing_url, referrer }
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
      writeStored(withContext(data))
      return
    }

    // URL sem parâmetros: NÃO apaga o que já existe (navegar entre páginas não zera).
    if (readStored()) return

    // Primeiro toque sem UTM: tenta derivar origem orgânica do referrer externo conhecido.
    // Não sobrescreve UTM real porque só roda quando não há nada armazenado.
    const src = referrerSource()
    if (src) {
      writeStored(withContext({ ...EMPTY, utm_source: src, utm_medium: "referral" }))
    }
  } catch {
    // nunca quebra a página
  }
}

export function getAttribution(): Attribution {
  const stored = readStored()
  return stored ? { ...EMPTY, ...stored.data } : { ...EMPTY }
}

// "paid" se houver QUALQUER click-id, OU se o utm_medium estiver na lista de pagos.
function classifyTraffic(a: Attribution): "paid" | "organic" {
  if (CLICK_ID_KEYS.some((key) => a[key])) return "paid"
  if (PAID_MEDIUMS.has(a.utm_medium.toLowerCase())) return "paid"
  return "organic"
}

export function getTrafficType(): "paid" | "organic" {
  return classifyTraffic(getAttribution())
}

// Campos de atribuição prontos para mesclar no payload do webhook.
// Todos default "" — nunca omitir campos (contrato do CRM).
export function getAttributionPayload(): Attribution & { traffic_type: "paid" | "organic" } {
  const a = getAttribution()
  return { ...a, traffic_type: classifyTraffic(a) }
}
