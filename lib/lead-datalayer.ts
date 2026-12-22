// Avisa o GTM que um lead do chat foi gravado no CRM (conversões otimizadas do Google e lead do Meta).
// O e-mail e o telefone vão sem hash: quem faz o hash é a tag do Google/Meta no GTM.

type RespostaCrm = { ok?: boolean; lead_id?: string | null } | null

const ORIGENS: [string, string][] = [
  ["/cafeatacado", "atacado"],
  ["/cafegourmet", "atacado-cafegourmet"],
  ["/terceirizacaocafe", "terceirizacao"],
  ["/graocafeteria", "graocafeteria"],
]

/** "+55" + DDD + número. Vazio quando não dá para ter certeza de que o número está completo. */
export function telefoneE164(bruto: string): string {
  const digitos = bruto.replace(/\D/g, "")
  return /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(digitos) ? `+55${digitos}` : ""
}

/** O CRM responde HTTP 200 até quando recusa o lead: o que vale é o `ok` do corpo. */
export function avisarLeadEnviado(
  resposta: RespostaCrm,
  lead: { pathname: string; email: string; telefone: string },
): boolean {
  if (resposta?.ok !== true) return false
  const origem = ORIGENS.find(([rota]) => lead.pathname.includes(rota))?.[1]
  if (!origem) return false

  const w = window as unknown as { dataLayer?: Record<string, unknown>[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({
    event: "lead_formulario_enviado",
    origem,
    email: lead.email.trim().toLowerCase(),
    telefone: telefoneE164(lead.telefone),
    ...(resposta.lead_id ? { lead_id: resposta.lead_id } : {}),
  })
  return true
}
