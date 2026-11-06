"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Coffee, Home, Store, Loader2 } from "lucide-react"
import { getAttributionPayload } from "@/lib/attribution"
import { CAFETERIA, CONDICOES, LOJA, PRODUTOS_REVENDA, VOLUMES } from "@/lib/atacado/politica"
import type { VolumeId } from "@/lib/atacado/politica"
import {
  formatarReais,
  montarPayloadLead,
  simularCafeteria,
  simularRevenda,
  whatsappValido,
} from "@/lib/atacado/calculo"
import type { SituacaoCnpj, TipoUso } from "@/lib/atacado/calculo"

const WEBHOOK_URL = "https://crm.canastrainteligencia.com/webhook/landing-page"

type Etapa = "tipo" | "volume" | "cnpj" | "resultado" | "casa" | "sem-cnpj" | "frio-enviado"

// Eventos para o GTM medir o funil (quanto sai no passo 1 como "casa", conversão do passo 3).
function registrar(evento: string, dados: Record<string, unknown> = {}) {
  try {
    const w = window as unknown as { dataLayer?: unknown[] }
    w.dataLayer = w.dataLayer || []
    w.dataLayer.push({ event: evento, ...dados })
  } catch {
    // nunca quebra a página
  }
}

function formatarWhatsapp(bruto: string): string {
  const d = bruto.replace(/\D/g, "").slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

function BotaoOpcao({
  icone,
  titulo,
  detalhe,
  onClick,
}: {
  icone?: React.ReactNode
  titulo: string
  detalhe?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full flex items-center gap-4 text-left rounded-2xl border-2 border-stone-200 bg-white px-4 py-4 md:px-5 transition-all hover:border-orange-500 hover:bg-orange-50/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 active:scale-[0.99]"
    >
      {icone && (
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-700 transition-colors group-hover:bg-orange-500 group-hover:text-white">
          {icone}
        </span>
      )}
      <span className="flex-1">
        <span className="block font-semibold text-stone-900 text-base md:text-lg leading-snug">{titulo}</span>
        {detalhe && <span className="block text-sm text-stone-500 mt-0.5">{detalhe}</span>}
      </span>
      <ArrowRight className="h-5 w-5 flex-shrink-0 text-stone-300 transition-colors group-hover:text-orange-500" />
    </button>
  )
}

function Faixa({
  rotulo,
  valor,
  min,
  max,
  passo,
  onChange,
}: {
  rotulo: React.ReactNode
  valor: number
  min: number
  max: number
  passo: number
  onChange: (n: number) => void
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-sm text-stone-600">{rotulo}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={passo}
        value={valor}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-orange-500 h-2 cursor-pointer"
      />
    </label>
  )
}

function Linha({ rotulo, valor, forte }: { rotulo: string; valor: string; forte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
      <span className="text-stone-600">{rotulo}</span>
      <span className={forte ? "font-bold text-stone-900" : "font-medium text-stone-800 tabular-nums"}>{valor}</span>
    </div>
  )
}

export default function CalculadoraLucro() {
  const router = useRouter()
  const [etapa, setEtapa] = useState<Etapa>("tipo")
  const [tipo, setTipo] = useState<TipoUso | null>(null)
  const [volume, setVolume] = useState<VolumeId | null>(null)
  const [cnpj, setCnpj] = useState<SituacaoCnpj | null>(null)

  // Simulador de revenda
  const [produtoId, setProdutoId] = useState(PRODUTOS_REVENDA[0].id)
  const produto = PRODUTOS_REVENDA.find((p) => p.id === produtoId) ?? PRODUTOS_REVENDA[0]
  const [pacotes, setPacotes] = useState(20)
  const [precoVenda, setPrecoVenda] = useState(produto.precoSugerido)

  // Simulador de cafeteria
  const [xicarasDia, setXicarasDia] = useState(20)
  const [precoXicara, setPrecoXicara] = useState(CAFETERIA.precoXicaraSugerido)

  // Formulário
  const [nome, setNome] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [cidade, setCidade] = useState("")
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)

  const revenda = useMemo(() => simularRevenda(pacotes, produto.precoPacote, precoVenda), [pacotes, produto, precoVenda])
  const cafeteria = useMemo(() => simularCafeteria(xicarasDia, precoXicara), [xicarasDia, precoXicara])

  const numeroPasso = etapa === "tipo" ? 1 : etapa === "volume" ? 2 : etapa === "cnpj" ? 3 : null

  const escolherTipo = (t: TipoUso) => {
    setTipo(t)
    registrar("calc_passo1", { tipo: t })
    setEtapa(t === "casa" ? "casa" : "volume")
  }

  const escolherVolume = (v: VolumeId) => {
    setVolume(v)
    const faixa = VOLUMES.find((x) => x.id === v)
    if (faixa) {
      setPacotes(faixa.pacotesIniciais)
      setXicarasDia(faixa.xicarasDiaIniciais)
    }
    registrar("calc_passo2", { tipo, volume: v })
    setEtapa("cnpj")
  }

  const escolherCnpj = (c: SituacaoCnpj) => {
    setCnpj(c)
    registrar("calc_passo3", { tipo, volume, cnpj: c })
    setEtapa(c === "nao" ? "sem-cnpj" : "resultado")
  }

  const escolherProduto = (id: string) => {
    const p = PRODUTOS_REVENDA.find((x) => x.id === id)
    if (!p) return
    setProdutoId(id)
    setPrecoVenda(p.precoSugerido)
  }

  const voltar = () => {
    setErro("")
    if (etapa === "volume" || etapa === "casa") setEtapa("tipo")
    else if (etapa === "cnpj") setEtapa("volume")
    else if (etapa === "resultado" || etapa === "sem-cnpj") setEtapa("cnpj")
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tipo || tipo === "casa" || !volume || !cnpj) return
    if (nome.trim().length < 2) return setErro("Digite o seu nome.")
    if (!whatsappValido(whatsapp)) return setErro("Digite o WhatsApp com DDD, por exemplo (34) 99999-9999.")
    if (cidade.trim().length < 2) return setErro("Digite a sua cidade e o estado.")
    setErro("")
    setEnviando(true)

    const payload = montarPayloadLead({ nome, whatsapp, cidade, tipo, volume, cnpj }, getAttributionPayload())
    try {
      await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      })
    } catch (err) {
      console.warn("Webhook CRM falhou (não bloqueia):", err)
    }

    if (cnpj === "nao") {
      // Lead frio: não conta como conversão e não vai para a página de obrigado dos anúncios.
      registrar("lead_atacado_frio", { tipo, volume })
      setEnviando(false)
      setEtapa("frio-enviado")
      return
    }
    registrar("lead_atacado", { tipo, volume, cnpj })
    router.push("/obrigadocafeatacado")
  }

  const formulario = (titulo: string, botao: string) => (
    <form onSubmit={enviar} className="space-y-3" noValidate>
      <p className="font-semibold text-stone-900">{titulo}</p>
      <input
        type="text"
        autoComplete="name"
        placeholder="Seu nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        className="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-orange-500"
      />
      <input
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="WhatsApp com DDD"
        value={whatsapp}
        onChange={(e) => setWhatsapp(formatarWhatsapp(e.target.value))}
        className="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-orange-500"
      />
      <input
        type="text"
        autoComplete="address-level2"
        placeholder="Cidade/UF (ex.: Uberlândia/MG)"
        value={cidade}
        onChange={(e) => setCidade(e.target.value)}
        className="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-orange-500"
      />
      {erro && <p className="text-sm text-red-600">{erro}</p>}
      <button
        type="submit"
        disabled={enviando}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 text-lg font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 disabled:opacity-70"
      >
        {enviando ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
        {botao}
      </button>
      <p className="text-xs text-stone-500 text-center">
        Usamos seus dados só para falar com você sobre revenda. Veja a{" "}
        <a href="/politica-de-privacidade" className="underline">
          política de privacidade
        </a>
        .
      </p>
    </form>
  )

  return (
    <div id="calculadora" className="relative scroll-mt-6 rounded-3xl bg-white shadow-2xl shadow-stone-900/10 ring-1 ring-stone-900/5 overflow-hidden">
      {/* Cabeçalho do cartão: passo e progresso */}
      <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-4 py-3 md:px-7 md:py-4">
        {etapa !== "tipo" && etapa !== "frio-enviado" ? (
          <button type="button" onClick={voltar} className="flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-900">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </button>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-wider text-orange-600 md:text-sm">Calcule seu lucro</span>
        )}
        {numeroPasso ? (
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-sm font-medium text-stone-500">Passo {numeroPasso} de 3</span>
            <div className="flex gap-1">
              {[1, 2, 3].map((n) => (
                <span key={n} className={`h-1.5 w-6 rounded-full ${n <= numeroPasso ? "bg-orange-500" : "bg-stone-200"}`} />
              ))}
            </div>
          </div>
        ) : etapa === "resultado" ? (
          <span className="flex items-center gap-1 text-sm font-medium text-emerald-700">
            <Check className="h-4 w-4" /> Sua simulação
          </span>
        ) : null}
      </div>

      <div className="px-4 py-5 md:px-7 md:py-7">
        {etapa === "tipo" && (
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-stone-900 leading-tight">Você vai usar o café para quê?</h2>
            <div className="space-y-3 pt-2">
              <BotaoOpcao icone={<Store className="h-6 w-6" />} titulo="Revender na minha loja" detalhe="Empório, mercado, loja de produtos naturais" onClick={() => escolherTipo("revenda")} />
              <BotaoOpcao icone={<Coffee className="h-6 w-6" />} titulo="Servir no meu negócio" detalhe="Cafeteria, restaurante, hotel ou escritório" onClick={() => escolherTipo("servico")} />
              <BotaoOpcao icone={<Home className="h-6 w-6" />} titulo="Tomar em casa" detalhe="Para mim e para a família" onClick={() => escolherTipo("casa")} />
            </div>
          </div>
        )}

        {etapa === "casa" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-stone-900 leading-tight">Para casa, o caminho é a nossa loja</h2>
            <p className="text-stone-600">
              Esta página é para quem revende ou serve café. O café para tomar em casa está na loja oficial
              {LOJA.freteGratisAcimaDeReais ? `, com frete grátis acima de ${formatarReais(LOJA.freteGratisAcimaDeReais)}` : ""}.
            </p>
            <a
              href={LOJA.url}
              onClick={() => registrar("calc_casa_loja")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-4 text-lg font-bold text-white transition hover:bg-stone-800"
            >
              Ir para a loja <ArrowRight className="h-5 w-5" />
            </a>
          </div>
        )}

        {etapa === "volume" && (
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-stone-900 leading-tight">
              Quanto café você {tipo === "servico" ? "usa" : "vende"} por mês?
            </h2>
            <p className="text-sm text-stone-500">Uma estimativa basta. Se ainda não vende, pense no que pretende.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {VOLUMES.map((v) => (
                <BotaoOpcao key={v.id} titulo={v.rotulo} detalhe={v.detalhe} onClick={() => escolherVolume(v.id)} />
              ))}
            </div>
          </div>
        )}

        {etapa === "cnpj" && (
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-stone-900 leading-tight">Sua empresa tem CNPJ?</h2>
            <p className="text-sm text-stone-500">Vendemos para revenda e serviço com nota fiscal para CNPJ, MEI incluído.</p>
            <div className="space-y-3 pt-2">
              <BotaoOpcao titulo="Sim, tenho CNPJ" onClick={() => escolherCnpj("sim")} />
              <BotaoOpcao titulo="Sou MEI" onClick={() => escolherCnpj("mei")} />
              <BotaoOpcao titulo="Ainda não" onClick={() => escolherCnpj("nao")} />
            </div>
          </div>
        )}

        {etapa === "sem-cnpj" && (
          <div className="space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 leading-tight">Por enquanto, revenda só com CNPJ</h2>
              <p className="mt-2 text-stone-600">
                Quer receber uma mensagem quando tivermos uma condição para quem está começando? Deixe seu contato.
              </p>
            </div>
            {formulario("Me avise", "Quero ser avisado")}
          </div>
        )}

        {etapa === "frio-enviado" && (
          <div className="space-y-3 text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Check className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-stone-900">Anotado!</h2>
            <p className="text-stone-600">Avisamos você pelo WhatsApp quando abrirmos a condição para quem está começando.</p>
            <a href={LOJA.url} className="inline-block pt-2 text-sm font-medium text-orange-600 underline underline-offset-4">
              Enquanto isso, conheça os cafés na loja
            </a>
          </div>
        )}

        {etapa === "resultado" && tipo === "revenda" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 leading-tight">Quanto você ganha revendendo</h2>
              <p className="mt-1 text-sm text-stone-500">Mexa nos controles e veja a conta do seu mês.</p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {PRODUTOS_REVENDA.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => escolherProduto(p.id)}
                  className={`rounded-xl border-2 p-1.5 text-center transition ${p.id === produtoId ? "border-orange-500 bg-orange-50" : "border-stone-200 hover:border-stone-300"}`}
                  aria-pressed={p.id === produtoId}
                >
                  <Image src={p.imagem} alt={p.nome} width={120} height={160} className="mx-auto h-16 w-auto object-contain md:h-20" />
                  <span className="mt-1 block text-[11px] font-medium leading-tight text-stone-700">{p.nome.split(" ")[0]}</span>
                </button>
              ))}
            </div>

            <div className="space-y-5">
              <Faixa
                rotulo={
                  <>
                    <span>Pacotes de {produto.nome.toLowerCase()} por mês</span>
                    <span className="font-bold text-stone-900 tabular-nums">{pacotes}</span>
                  </>
                }
                valor={pacotes}
                min={10}
                max={600}
                passo={5}
                onChange={setPacotes}
              />
              <Faixa
                rotulo={
                  <>
                    <span>Seu preço de venda (sugerido {formatarReais(produto.precoSugerido)})</span>
                    <span className="font-bold text-stone-900 tabular-nums">{formatarReais(precoVenda)}</span>
                  </>
                }
                valor={precoVenda}
                min={Math.ceil(produto.precoPacote)}
                max={Math.ceil(produto.precoSugerido * 1.3)}
                passo={0.5}
                onChange={setPrecoVenda}
              />
            </div>

            <div className="rounded-2xl bg-stone-900 p-5 text-white">
              <p className="text-sm text-stone-300">Seu lucro bruto por mês</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums text-orange-400">{formatarReais(revenda.lucro)}</p>
              <p className="mt-1 text-sm text-stone-300">
                {formatarReais(revenda.lucroPorPacote)} por pacote · margem de {revenda.margemPct}%
              </p>
              <div className="mt-4 border-t border-white/10 pt-3 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-stone-400">Você compra {pacotes} × {formatarReais(produto.precoPacote)}</span>
                  <span className="tabular-nums">{formatarReais(revenda.investimento)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-400">Vende {pacotes} × {formatarReais(precoVenda)}</span>
                  <span className="tabular-nums">{formatarReais(revenda.faturamento)}</span>
                </div>
              </div>
            </div>
            <p className="-mt-3 text-xs text-stone-500">
              {revenda.atingePedidoMinimo
                ? revenda.freteGratis
                  ? "Esse pedido já tem frete grátis."
                  : `Frete pelo seu CEP; grátis a partir de ${formatarReais(CONDICOES.freteGratisAcimaDeReais)}.`
                : `Pedido mínimo de ${formatarReais(CONDICOES.pedidoMinimoReais)}${CONDICOES.podeMisturarSabores ? ", misturando sabores" : ""}.`}{" "}
              Lucro bruto: antes de impostos e frete.
            </p>

            {formulario("Receba a tabela e fale com o João, nosso consultor de revenda", "Quero revender")}
          </div>
        )}

        {etapa === "resultado" && tipo === "servico" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-stone-900 leading-tight">Quanto custa cada xícara</h2>
              <p className="mt-1 text-sm text-stone-500">
                Com o {CAFETERIA.produto}, {CAFETERIA.gramasPorEspresso} g por espresso.
              </p>
            </div>

            <div className="space-y-5">
              <Faixa
                rotulo={
                  <>
                    <span>Xícaras por dia</span>
                    <span className="font-bold text-stone-900 tabular-nums">{xicarasDia}</span>
                  </>
                }
                valor={xicarasDia}
                min={5}
                max={600}
                passo={5}
                onChange={setXicarasDia}
              />
              <Faixa
                rotulo={
                  <>
                    <span>Preço da sua xícara</span>
                    <span className="font-bold text-stone-900 tabular-nums">{formatarReais(precoXicara)}</span>
                  </>
                }
                valor={precoXicara}
                min={3}
                max={15}
                passo={0.5}
                onChange={setPrecoXicara}
              />
            </div>

            <div className="rounded-2xl bg-stone-900 p-5 text-white">
              <p className="text-sm text-stone-300">Custo do café por xícara</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight tabular-nums text-orange-400">{formatarReais(cafeteria.custoPorXicara)}</p>
              <div className="mt-4 border-t border-white/10 pt-3 text-sm">
                <div className="flex justify-between py-1">
                  <span className="text-stone-400">Café por mês (26 dias)</span>
                  <span className="tabular-nums">{cafeteria.kgPorMes.toLocaleString("pt-BR")} kg · {formatarReais(cafeteria.custoCafeMes)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-stone-400">Vendas menos o custo do café</span>
                  <span className="tabular-nums">{formatarReais(cafeteria.margemCafeMes)}</span>
                </div>
              </div>
            </div>
            <p className="-mt-3 text-xs text-stone-500">Para provar antes, mandamos o {CAFETERIA.kitAmostra}.</p>

            {formulario("Peça o kit de amostra e fale com o João", "Quero provar")}
          </div>
        )}
      </div>
    </div>
  )
}
