# Handoff — Recebimento da atribuição (UTMs + click-ids) no CRM

> **Para quem é este doc:** a IA/dev que trabalha **no repositório do CRM** (o serviço que expõe `https://crm.canastrainteligencia.com/webhook/landing-page` e persiste leads no Supabase). **Não é código da Landing Page.**
>
> **Objetivo:** fazer o CRM **receber, classificar e persistir** os campos de atribuição que as Landing Pages agora enviam em TODO lead, para distinguir tráfego **pago × orgânico** e atribuir conversões no Google/Meta/TikTok/Bing Ads.
>
> **Estado atual da LP:** já implementado e em produção. A LP captura os identificadores na URL (last-touch, 90 dias em localStorage) e os anexa ao MESMO webhook que já existia. A mudança do lado do CRM é **aditiva** — nenhum campo antigo muda.

---

## 1. Contrato do payload (o que a LP envia)

`POST https://crm.canastrainteligencia.com/webhook/landing-page`
`Content-Type: application/json`

```json
{
  "nome": "Fulano",
  "whatsapp": "5534999999999",
  "email": "fulano@exemplo.com",
  "origem": "atacado",
  "timestamp": "2026-08-03T14:00:00.000Z",

  "gclid": "",
  "fbclid": "",
  "ctwa_clid": "",
  "msclkid": "",
  "ttclid": "",

  "utm_source": "instagram",
  "utm_medium": "bio",
  "utm_campaign": "link_bio",
  "utm_content": "",
  "utm_term": "",

  "landing_url": "https://SEU-DOMINIO/cafeatacado?utm_source=instagram&utm_medium=bio&utm_campaign=link_bio",
  "referrer": "https://l.instagram.com/",

  "traffic_type": "organic"
}
```

### Regras do contrato (não quebrar)
- **Todos os campos sempre presentes.** Campo ausente vem como **string vazia `""`**, nunca omitido nem `null`.
- **Nomes exatos** (a LP não vai renomear): `gclid, fbclid, ctwa_clid, msclkid, ttclid, utm_source, utm_medium, utm_campaign, utm_content, utm_term, landing_url, referrer, traffic_type`.
- `whatsapp`: só dígitos com DDI (ex. `5534999999999`). Normalize com `replace(/\D/g, "")` por garantia.
- `origem`: `atacado` | `graocafeteria` | `terceirizacao` | `Chat WhatsApp`.
- `traffic_type`: `"paid"` | `"organic"` — **conveniência**; o CRM pode (e deve) re-derivar.
- **Disparo duplo do chat:** o chat dispara 2×  — uma captura antecipada (nome+telefone, `email:""`) e o final (com e-mail). Ambos trazem a mesma atribuição. Trate por **upsert idempotente** (ver §4).
- O endpoint **sempre responde HTTP 200** — a LP é fire-and-forget e não valida a resposta.

---

## 2. Como classificar pago × orgânico

**Pago** se QUALQUER click-id vier preenchido:
`gclid` (Google), `fbclid` (Meta), `ctwa_clid` (Click-to-WhatsApp), `msclkid` (Bing), `ttclid` (TikTok).

**OU** se `utm_medium` (minúsculas) ∈
`{cpc, ppc, paid, paid_social, paidsocial, paid_search, display, cpm}`.

Senão → **orgânico**.

> Re-derive no CRM em vez de confiar cegamente no `traffic_type` da LP (defesa em profundidade).

Cada click-id alimenta um canal:
- `gclid` → conversões offline do Google Ads (CSV de importação).
- `fbclid` / `ctwa_clid` → Meta CAPI.
- `msclkid` → Microsoft/Bing Ads.
- `ttclid` → TikTok Events API.

---

## 3. Migration Supabase

```sql
-- Colunas de atribuição no lead. gclid/fbclid/utm_* podem já existir
-- (migration 20260618_leads_traffic_tracking.sql); adicione só o que faltar.
ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS gclid        text,
  ADD COLUMN IF NOT EXISTS fbclid       text,
  ADD COLUMN IF NOT EXISTS ctwa_clid    text,
  ADD COLUMN IF NOT EXISTS msclkid      text,
  ADD COLUMN IF NOT EXISTS ttclid       text,
  ADD COLUMN IF NOT EXISTS utm_source   text,
  ADD COLUMN IF NOT EXISTS utm_medium   text,
  ADD COLUMN IF NOT EXISTS utm_campaign text,
  ADD COLUMN IF NOT EXISTS utm_content  text,
  ADD COLUMN IF NOT EXISTS utm_term     text,
  ADD COLUMN IF NOT EXISTS landing_url  text,
  ADD COLUMN IF NOT EXISTS referrer     text,
  ADD COLUMN IF NOT EXISTS traffic_type text; -- 'paid' | 'organic'

-- Necessário para o upsert idempotente por telefone (§4).
CREATE UNIQUE INDEX IF NOT EXISTS leads_whatsapp_key ON leads (whatsapp);
```

---

## 4. PROMPT para colar no repositório do CRM

Copie o bloco inteiro e entregue ao agente que trabalha no repo do CRM.

````text
CONTEXTO
Este serviço expõe o webhook https://crm.canastrainteligencia.com/webhook/landing-page e
persiste leads no Supabase (tabela `leads`). As Landing Pages passaram a enviar, em TODO
lead, campos de atribuição (click-ids pagos + UTMs completas + contexto). Precisamos
RECEBER, CLASSIFICAR (pago x orgânico) e PERSISTIR esses campos sem quebrar o fluxo atual.

CONTRATO DO PAYLOAD (nomes exatos; campo ausente vem como "" — nunca null/omitido)
  nome, whatsapp, email, origem, timestamp,
  gclid, fbclid, ctwa_clid, msclkid, ttclid,
  utm_source, utm_medium, utm_campaign, utm_content, utm_term,
  landing_url, referrer, traffic_type

TAREFA
1) Migration: garanta as colunas em `leads` (ver ALTER TABLE do doc) e o índice único
   em `whatsapp`. Use ADD COLUMN IF NOT EXISTS (não recrie colunas já existentes).

2) Normalização de entrada:
   - whatsapp = body.whatsapp.replace(/\D/g, "");  se vazio -> ignore o lead (não crie lixo).
   - Trate todo campo como string; converta "" para NULL antes de gravar.

3) Classificação (re-derive, não confie no traffic_type da LP):
   paidClickId = gclid || fbclid || ctwa_clid || msclkid || ttclid
   paidMedium  = utm_medium.toLowerCase() ∈ {cpc,ppc,paid,paid_social,paidsocial,
                 paid_search,display,cpm}
   traffic_type = (paidClickId || paidMedium) ? "paid" : "organic"

4) Persistência IDEMPOTENTE por telefone (o chat dispara 2x — antecipado sem e-mail e
   final com e-mail; NÃO duplicar):
   - upsert em `leads` com onConflict = "whatsapp".
   - Enriquecimento sem apagar first-touch: ao atualizar, NÃO sobrescreva um campo já
     preenchido com "" vindo do disparo final. (ex.: COALESCE(novo_nao_vazio, antigo);
     ou aplique só os campos não-vazios do payload no update.)
   - Grave/atualize updated_at; preserve created_at (first-touch).

5) Resposta: sempre HTTP 200 (a LP é fire-and-forget). Logue erros internamente; não
   use o status como validação para a LP.

REGRAS DE CONTRATO (não renomear — a LP depende destes nomes)
   gclid, fbclid, ctwa_clid, msclkid, ttclid, utm_source, utm_medium, utm_campaign,
   utm_content, utm_term, landing_url, referrer, traffic_type.

ENTREGÁVEL
- Migration aplicada (colunas + índice único em whatsapp).
- Handler do webhook: normaliza, classifica, faz upsert idempotente por whatsapp.
- Teste: 2 POSTs com o mesmo whatsapp (1º sem email, 2º com email) => 1 único lead,
  email preenchido no fim, atribuição preservada, traffic_type correto.
- Teste: POST com gclid preenchido => traffic_type="paid"; com utm_medium=bio => "organic".
````

---

## 5. Implementação de referência (Node/TypeScript)

```ts
// crm/webhook/landing-page.ts
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

const s = (v: unknown): string => (typeof v === "string" ? v.trim() : "")
const nz = (v: string): string | null => (v ? v : null) // "" -> null

const PAID_MEDIUMS = ["cpc", "ppc", "paid", "paid_social", "paidsocial", "paid_search", "display", "cpm"]

export async function handleLandingPageWebhook(body: Record<string, unknown>) {
  const whatsapp = s(body.whatsapp).replace(/\D/g, "")
  if (!whatsapp) return { status: 200, ignored: "missing_whatsapp" }

  const clickIds = ["gclid", "fbclid", "ctwa_clid", "msclkid", "ttclid"]
  const paidClickId = clickIds.some((k) => s(body[k]))
  const paidMedium = PAID_MEDIUMS.includes(s(body.utm_medium).toLowerCase())
  const traffic_type: "paid" | "organic" = paidClickId || paidMedium ? "paid" : "organic"

  // Só campos não-vazios entram no update — assim o disparo final (com "") não apaga
  // a atribuição gravada no first-touch.
  const attributionCols = [
    ...clickIds,
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
    "landing_url", "referrer",
  ]
  const nonEmptyAttribution = Object.fromEntries(
    attributionCols.map((k) => [k, s(body[k])]).filter(([, v]) => v !== "")
  )

  const { data, error } = await supabase
    .from("leads")
    .upsert(
      {
        whatsapp,
        nome: nz(s(body.nome)),
        email: nz(s(body.email)),
        origem: nz(s(body.origem)),
        ...nonEmptyAttribution,
        traffic_type,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "whatsapp" }
    )
    .select()
    .single()

  if (error) {
    console.error("[landing-page webhook]", error) // loga, mas responde 200
    return { status: 200, error: "persist_failed" }
  }
  return { status: 200, leadId: data.id, traffic_type }
}
```

> Observação: se o seu upsert do Supabase sobrescrever `nome`/`email` com `null` no conflito,
> troque por um fluxo select-then-insert/update ou uma função RPC que faça
> `COALESCE(EXCLUDED.col, leads.col)` para preservar o first-touch. A regra é: **nunca
> deixar o 2º disparo (com campos vazios) apagar o que o 1º gravou.**
