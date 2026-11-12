// lib/atacado/calculo.ts
// Contas do simulador de lucro e montagem do lead para o webhook do CRM.
// Funções puras: os números vêm de lib/atacado/politica.ts.

import { CAFETERIA, CONDICOES } from "./politica"
import type { VolumeId } from "./politica"

export type TipoUso = "revenda" | "servico" | "casa"
export type SituacaoCnpj = "sim" | "mei" | "nao"

const arred = (n: number) => Math.round(n * 100) / 100

export interface SimulacaoRevenda {
  investimento: number
  faturamento: number
  lucro: number
  margemPct: number
  lucroPorPacote: number
  atingePedidoMinimo: boolean
  freteGratis: boolean
}

export function simularRevenda(pacotes: number, precoPacote: number, precoVenda: number): SimulacaoRevenda {
  const qtd = Math.max(0, Math.floor(pacotes))
  const investimento = arred(qtd * precoPacote)
  const faturamento = arred(qtd * precoVenda)
  const lucro = arred(faturamento - investimento)
  const margemPct = precoVenda > 0 ? Math.round(((precoVenda - precoPacote) / precoVenda) * 100) : 0
  return {
    investimento,
    faturamento,
    lucro,
    margemPct,
    lucroPorPacote: arred(precoVenda - precoPacote),
    atingePedidoMinimo: investimento >= CONDICOES.pedidoMinimoReais,
    freteGratis: investimento >= CONDICOES.freteGratisAcimaDeReais,
  }
}

export interface SimulacaoCafeteria {
  custoPorXicara: number
  kgPorMes: number
  custoCafeMes: number
  faturamentoMes: number
  margemCafeMes: number
}

/** Conta por xícara de espresso. `diasPorMes` padrão: 26 dias de funcionamento. */
export function simularCafeteria(xicarasDia: number, precoXicara: number, diasPorMes = 26): SimulacaoCafeteria {
  const xicarasMes = Math.max(0, Math.floor(xicarasDia)) * diasPorMes
  const custoPorXicara = arred((CAFETERIA.precoKg / 1000) * CAFETERIA.gramasPorEspresso)
  const kgPorMes = Math.round(((xicarasMes * CAFETERIA.gramasPorEspresso) / 1000) * 10) / 10
  const custoCafeMes = arred(kgPorMes * CAFETERIA.precoKg)
  const faturamentoMes = arred(xicarasMes * precoXicara)
  return {
    custoPorXicara,
    kgPorMes,
    custoCafeMes,
    faturamentoMes,
    margemCafeMes: arred(faturamentoMes - custoCafeMes),
  }
}

export const formatarReais = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 })

export type VersaoPagina = "video" | "fotos"

/**
 * Origem gravada no CRM. Contém "atacado", então o CRM põe no funil "Valeria - Atacado".
 * A versão (video/fotos) permite comparar as duas aberturas da página.
 */
export function origemDoLead(cnpj: SituacaoCnpj, versao: VersaoPagina): string {
  const base = `atacado-game-${versao}`
  return cnpj === "nao" ? `${base}-sem-cnpj` : base
}

export interface DadosLead {
  nome: string
  whatsapp: string
  cidade: string
  tipo: Exclude<TipoUso, "casa">
  volume: VolumeId
  cnpj: SituacaoCnpj
  versao: VersaoPagina
}

/**
 * Payload do POST /webhook/landing-page. Mantém os campos de sempre (nome, whatsapp, email,
 * origem, timestamp) e acrescenta tipo, volume, cnpj e cidade. A atribuição (gclid, fbclid,
 * UTMs etc.) entra por `atribuicao` (getAttributionPayload()).
 */
export function montarPayloadLead<A extends object>(dados: DadosLead, atribuicao: A, agora = new Date()) {
  return {
    nome: dados.nome.trim(),
    whatsapp: dados.whatsapp.replace(/\D/g, ""),
    email: "",
    origem: origemDoLead(dados.cnpj, dados.versao),
    timestamp: agora.toISOString(),
    tipo: dados.tipo,
    volume: dados.volume,
    cnpj: dados.cnpj,
    cidade: dados.cidade.trim(),
    ...atribuicao,
  }
}

/** Telefone BR com DDD: 10 ou 11 dígitos (aceita 55 na frente). */
export function whatsappValido(bruto: string): boolean {
  let d = bruto.replace(/\D/g, "")
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2)
  return d.length === 10 || d.length === 11
}
