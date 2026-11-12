"use client"

// Landing gamificada de atacado: uma tela fixa (sem scroll), pensada para celular.
// Fluxo: abertura (vídeo ou 4 fotos) → 3 perguntas → simulador → formulário.

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, Check, Coffee, Home, Loader2, Play, Store } from "lucide-react"
import { getAttributionPayload } from "@/lib/attribution"
import { CAFETERIA, CONDICOES, LOJA, PAGINA_ATIVA, POLITICA_PROVISORIA, PRODUTOS_REVENDA, VOLUMES } from "@/lib/atacado/politica"
import type { VolumeId } from "@/lib/atacado/politica"
import { formatarReais, montarPayloadLead, simularCafeteria, simularRevenda, whatsappValido } from "@/lib/atacado/calculo"
import type { SituacaoCnpj, TipoUso, VersaoPagina } from "@/lib/atacado/calculo"

const WEBHOOK_URL = "https://crm.canastrainteligencia.com/webhook/landing-page"
const VIDEO_URL = "/lv_0_20251112105610.mp4"

type Tela = "abertura" | "tipo" | "volume" | "cnpj" | "simulador" | "formulario" | "casa" | "sem-cnpj" | "frio-enviado"

// Ordem das telas que contam no progresso.
const PROGRESSO: Tela[] = ["tipo", "volume", "cnpj", "simulador", "formulario"]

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

function Opcao({ icone, titulo, detalhe, onClick }: { icone?: React.ReactNode; titulo: string; detalhe?: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-2xl border-2 border-stone-200 bg-white px-4 py-3.5 text-left transition active:scale-[0.98] active:border-orange-500 active:bg-orange-50 hover:border-orange-400"
    >
      {icone && (
        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-700">{icone}</span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] font-semibold leading-snug text-stone-900">{titulo}</span>
        {detalhe && <span className="mt-0.5 block text-[13px] leading-snug text-stone-500">{detalhe}</span>}
      </span>
      <ArrowRight className="h-5 w-5 flex-shrink-0 text-stone-300 group-hover:text-orange-500" />
    </button>
  )
}

function Botao({ children, onClick, tipo = "button", carregando, escuro, desativado }: { children: React.ReactNode; onClick?: () => void; tipo?: "button" | "submit"; carregando?: boolean; escuro?: boolean; desativado?: boolean }) {
  return (
    <button
      type={tipo}
      onClick={onClick}
      disabled={carregando || desativado}
      className={`flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-lg font-bold shadow-lg transition active:scale-[0.98] disabled:opacity-70 ${
        desativado ? "cursor-not-allowed bg-stone-300 text-stone-600 shadow-none active:scale-100" : escuro ? "bg-stone-900 text-white shadow-stone-900/20" : "bg-orange-500 text-white shadow-orange-500/30 hover:bg-orange-600"
      }`}
    >
      {carregando && <Loader2 className="h-5 w-5 animate-spin" />}
      {children}
    </button>
  )
}

function Faixa({ rotulo, valor, min, max, passo, onChange }: { rotulo: React.ReactNode; valor: number; min: number; max: number; passo: number; onChange: (n: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-[13px] text-stone-600">{rotulo}</span>
      <input type="range" min={min} max={max} step={passo} value={valor} onChange={(e) => onChange(Number(e.target.value))} className="mt-1.5 h-2 w-full cursor-pointer accent-orange-500" />
    </label>
  )
}

const Titulo = ({ children, sub }: { children: React.ReactNode; sub?: string }) => (
  <div>
    <h1 className="text-[26px] font-extrabold leading-[1.15] tracking-tight text-stone-900">{children}</h1>
    {sub && <p className="mt-1.5 text-[15px] leading-snug text-stone-500">{sub}</p>}
  </div>
)

export default function JogoAtacado({ versao }: { versao: VersaoPagina }) {
  const router = useRouter()
  const [tela, setTela] = useState<Tela>("abertura")
  const [tipo, setTipo] = useState<TipoUso | null>(null)
  const [volume, setVolume] = useState<VolumeId | null>(null)
  const [cnpj, setCnpj] = useState<SituacaoCnpj | null>(null)

  const [produtoId, setProdutoId] = useState(PRODUTOS_REVENDA[0].id)
  const produto = PRODUTOS_REVENDA.find((p) => p.id === produtoId) ?? PRODUTOS_REVENDA[0]
  const unidade = produto.unidade ?? "pacote"
  const [qtd, setQtd] = useState(20)
  const [precoVenda, setPrecoVenda] = useState(produto.precoSugerido)
  const [xicarasDia, setXicarasDia] = useState(20)
  const [precoXicara, setPrecoXicara] = useState(CAFETERIA.precoXicaraSugerido)

  const [nome, setNome] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [cidade, setCidade] = useState("")
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)

  // Versão vídeo: começa pausado; o clique toca COM som; aos 5 s aparece "Ver mais";
  // se a pessoa assistir até o fim, segue sozinha para a 1ª pergunta.
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [tocando, setTocando] = useState(false)
  const [mostrarVerMais, setMostrarVerMais] = useState(false)

  const revenda = useMemo(() => simularRevenda(qtd, produto.precoPacote, precoVenda), [qtd, produto, precoVenda])
  const cafeteria = useMemo(() => simularCafeteria(xicarasDia, precoXicara), [xicarasDia, precoXicara])

  useEffect(() => {
    registrar("game_abertura", { versao })
  }, [versao])

  // Saiu da abertura: o vídeo para. Ao voltar, ele espera um novo clique.
  useEffect(() => {
    if (tela !== "abertura") videoRef.current?.pause()
  }, [tela])

  const tocarVideo = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = false
    v.volume = 1
    v.play().catch(() => {
      // navegador recusou som: toca sem som para não travar a página
      v.muted = true
      v.play().catch(() => {})
    })
    registrar("game_video_play", { versao })
  }

  const pularVideo = () => {
    registrar("game_video_ver_mais", { versao, segundos: Math.round(videoRef.current?.currentTime ?? 0) })
    ir("tipo")
  }

  const fimDoVideo = () => {
    registrar("game_video_fim", { versao })
    ir("tipo")
  }

  const ir = (t: Tela) => {
    setErro("")
    setTela(t)
  }

  const comecar = () => {
    registrar("game_comecar", { versao })
    ir("tipo")
  }
  const escolherTipo = (t: TipoUso) => {
    setTipo(t)
    registrar("calc_passo1", { versao, tipo: t })
    ir(t === "casa" ? "casa" : "volume")
  }
  const escolherVolume = (v: VolumeId) => {
    setVolume(v)
    const faixa = VOLUMES.find((x) => x.id === v)
    if (faixa) {
      setQtd(faixa.pacotesIniciais)
      setXicarasDia(faixa.xicarasDiaIniciais)
    }
    registrar("calc_passo2", { versao, tipo, volume: v })
    ir("cnpj")
  }
  const escolherCnpj = (c: SituacaoCnpj) => {
    setCnpj(c)
    registrar("calc_passo3", { versao, tipo, volume, cnpj: c })
    ir(c === "nao" ? "sem-cnpj" : "simulador")
  }
  const escolherProduto = (id: string) => {
    const p = PRODUTOS_REVENDA.find((x) => x.id === id)
    if (!p) return
    setProdutoId(id)
    setPrecoVenda(p.precoSugerido)
  }

  const voltar = () => {
    const mapa: Partial<Record<Tela, Tela>> = {
      tipo: "abertura",
      casa: "tipo",
      volume: "tipo",
      cnpj: "volume",
      "sem-cnpj": "cnpj",
      simulador: "cnpj",
      formulario: "simulador",
    }
    const anterior = mapa[tela]
    if (anterior) ir(anterior)
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    // Página inativa (só para análise): nada sai para o CRM.
    if (!PAGINA_ATIVA) return setErro("Página inativa: o envio está desligado nesta prévia.")
    if (!tipo || tipo === "casa" || !volume || !cnpj) return
    if (nome.trim().length < 2) return setErro("Digite o seu nome.")
    if (!whatsappValido(whatsapp)) return setErro("WhatsApp com DDD, ex.: (34) 99999-9999.")
    if (cidade.trim().length < 2) return setErro("Digite a sua cidade e o estado.")
    setErro("")
    setEnviando(true)
    const payload = montarPayloadLead({ nome, whatsapp, cidade, tipo, volume, cnpj, versao }, getAttributionPayload())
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
      // Lead frio: não é conversão e não vai para a página de obrigado dos anúncios.
      registrar("lead_atacado_frio", { versao, tipo, volume })
      setEnviando(false)
      ir("frio-enviado")
      return
    }
    registrar("lead_atacado", { versao, tipo, volume, cnpj })
    router.push("/obrigadocafeatacado")
  }

  const campos = (
    <div className="space-y-2.5">
      <input type="text" autoComplete="name" placeholder="Seu nome" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-orange-500" />
      <input type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="WhatsApp com DDD" value={whatsapp} onChange={(e) => setWhatsapp(formatarWhatsapp(e.target.value))} className="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-orange-500" />
      <input type="text" autoComplete="address-level2" placeholder="Cidade/UF (ex.: Uberlândia/MG)" value={cidade} onChange={(e) => setCidade(e.target.value)} className="w-full rounded-xl border-2 border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-orange-500" />
      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </div>
  )

  const passo = PROGRESSO.indexOf(tela)
  const naAbertura = tela === "abertura"
  const aberturaVideo = naAbertura && versao === "video"

  return (
    <div className="fixed inset-0 flex justify-center overflow-hidden bg-stone-900 md:bg-[#e9e2d8]">
      <div className={`relative flex h-[100dvh] w-full max-w-[440px] flex-col overflow-hidden md:my-4 md:h-[calc(100dvh-2rem)] md:max-h-[900px] md:rounded-[32px] md:shadow-2xl ${aberturaVideo ? "bg-black" : "bg-[#faf6f0]"}`}>
        {!PAGINA_ATIVA ? (
          <div className="relative z-30 flex-shrink-0 bg-yellow-300 px-3 py-1 text-center text-[10px] font-semibold leading-tight text-yellow-950">
            PÁGINA INATIVA · prévia para análise · formulário desligado{POLITICA_PROVISORIA ? " · valores provisórios" : ""}
          </div>
        ) : (
          POLITICA_PROVISORIA && (
            <div className="relative z-30 flex-shrink-0 bg-yellow-300 px-3 py-1 text-center text-[10px] font-semibold leading-tight text-yellow-950">
              PRÉVIA · valores provisórios · não publicar
            </div>
          )
        )}

        {/* VÍDEO DE FUNDO (versão vídeo) */}
        {versao === "video" && (
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${aberturaVideo ? "opacity-100" : "pointer-events-none opacity-0"}`}
            src={`${VIDEO_URL}#t=0.1`}
            playsInline
            preload="metadata"
            onClick={() => videoRef.current?.pause()}
            onPlay={() => setTocando(true)}
            onPause={() => setTocando(false)}
            onTimeUpdate={(e) => {
              if (!mostrarVerMais && e.currentTarget.currentTime >= 5) setMostrarVerMais(true)
            }}
            onEnded={fimDoVideo}
          />
        )}

        {/* TOPO: voltar, logo, progresso */}
        <header className={`relative z-20 flex flex-shrink-0 items-center gap-3 px-4 pt-3 pb-2 ${aberturaVideo ? "text-white" : ""}`}>
          {naAbertura || tela === "frio-enviado" ? (
            <Image src="/images/logo-canastra.png" alt="Café Canastra" width={150} height={90} priority className={`h-10 w-auto ${aberturaVideo ? "invert" : ""}`} />
          ) : (
            <button type="button" onClick={voltar} aria-label="Voltar" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-stone-600 active:bg-stone-200">
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          {passo >= 0 && (
            <div className="flex flex-1 gap-1.5">
              {PROGRESSO.map((t, i) => (
                <span key={t} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= passo ? "bg-orange-500" : "bg-stone-200"}`} />
              ))}
            </div>
          )}
        </header>

        {/* CORPO: uma tela por vez, sem rolagem */}
        <main key={tela} className="relative z-10 flex min-h-0 flex-1 flex-col px-5 pb-5 animate-in fade-in slide-in-from-right-4 duration-300">
          {tela === "abertura" && versao === "video" && (
            <div className="pointer-events-none flex flex-1 flex-col">
              {!tocando && (
                <button
                  type="button"
                  onClick={tocarVideo}
                  aria-label="Clique para ver o vídeo"
                  className="pointer-events-auto m-auto flex flex-col items-center gap-4 text-white"
                >
                  <span className="flex h-32 w-32 items-center justify-center rounded-full bg-orange-500 shadow-2xl shadow-black/50 ring-8 ring-white/25 transition active:scale-95">
                    <Play className="ml-2 h-16 w-16 fill-white" />
                  </span>
                  <span className="rounded-full bg-black/55 px-5 py-2.5 text-xl font-bold backdrop-blur-sm">Clique para ver o vídeo</span>
                </button>
              )}
              {mostrarVerMais && (
                <button
                  type="button"
                  onClick={pularVideo}
                  className="pointer-events-auto mt-auto self-center px-6 py-3 text-lg font-semibold text-white underline underline-offset-4 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
                >
                  Ver mais
                </button>
              )}
            </div>
          )}

          {tela === "abertura" && versao === "fotos" && (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <Titulo sub="Da nossa fazenda em Pratinha/MG, para lojas, empórios e cafeterias.">
                Café especial da Serra da Canastra <span className="text-orange-600">para revender</span>
              </Titulo>
              <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2.5">
                {PRODUTOS_REVENDA.map((p) => (
                  <div key={p.id} className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-stone-900/5">
                    <div className="relative min-h-0 flex-1">
                      <Image src={p.imagem} alt={p.nome} fill sizes="200px" className="object-contain p-1" priority />
                    </div>
                    <p className="flex-shrink-0 px-2 pb-2 text-center text-[13px] font-semibold leading-tight text-stone-800">{p.nome.split(" (")[0].replace(" 250 g moído", "")}</p>
                  </div>
                ))}
              </div>
              <Botao onClick={comecar}>
                Ver mais <ArrowRight className="h-5 w-5" />
              </Botao>
            </div>
          )}

          {tela === "tipo" && (
            <div className="flex flex-1 flex-col gap-4">
              <Titulo sub="Pergunta 1 de 3">Você vai usar o café para quê?</Titulo>
              <div className="space-y-2.5">
                <Opcao icone={<Store className="h-6 w-6" />} titulo="Revender na minha loja" detalhe="Empório, mercado, loja de naturais" onClick={() => escolherTipo("revenda")} />
                <Opcao icone={<Coffee className="h-6 w-6" />} titulo="Servir no meu negócio" detalhe="Cafeteria, restaurante, hotel, escritório" onClick={() => escolherTipo("servico")} />
                <Opcao icone={<Home className="h-6 w-6" />} titulo="Tomar em casa" detalhe="Para mim e para a família" onClick={() => escolherTipo("casa")} />
              </div>
            </div>
          )}

          {tela === "casa" && (
            <div className="flex flex-1 flex-col gap-4">
              <Titulo sub={`Esta página é para quem revende ou serve café. O café para casa está na nossa loja oficial${LOJA.freteGratisAcimaDeReais ? `, com frete grátis acima de ${formatarReais(LOJA.freteGratisAcimaDeReais)}` : ""}.`}>
                Para casa, o caminho é a nossa loja
              </Titulo>
              <div className="relative min-h-0 flex-1">
                <Image src="/atacado/kit-3-sabores.jpg" alt="Café Canastra Clássico, Suave e Canela" fill sizes="400px" className="object-contain mix-blend-multiply" />
              </div>
              <a href={LOJA.url} onClick={() => registrar("calc_casa_loja", { versao })} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-stone-900 px-6 py-4 text-lg font-bold text-white">
                Ir para a loja <ArrowRight className="h-5 w-5" />
              </a>
            </div>
          )}

          {tela === "volume" && (
            <div className="flex flex-1 flex-col gap-4">
              <Titulo sub="Pergunta 2 de 3 · uma estimativa basta">
                Quanto café você {tipo === "servico" ? "usa" : "vende"} por mês?
              </Titulo>
              <div className="grid grid-cols-2 gap-2.5">
                {VOLUMES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => escolherVolume(v.id)}
                    className="flex aspect-[4/3] flex-col items-center justify-center rounded-2xl border-2 border-stone-200 bg-white p-3 text-center transition active:scale-[0.97] active:border-orange-500 active:bg-orange-50 hover:border-orange-400"
                  >
                    <span className="text-xl font-extrabold text-stone-900">{v.rotulo}</span>
                    <span className="mt-1 text-[12px] leading-tight text-stone-500">{v.detalhe}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tela === "cnpj" && (
            <div className="flex flex-1 flex-col gap-4">
              <Titulo sub="Pergunta 3 de 3 · vendemos com nota fiscal">Sua empresa tem CNPJ?</Titulo>
              <div className="space-y-2.5">
                <Opcao titulo="Sim, tenho CNPJ" onClick={() => escolherCnpj("sim")} />
                <Opcao titulo="Sou MEI" onClick={() => escolherCnpj("mei")} />
                <Opcao titulo="Ainda não" onClick={() => escolherCnpj("nao")} />
              </div>
            </div>
          )}

          {tela === "sem-cnpj" && (
            <form onSubmit={enviar} noValidate className="flex flex-1 flex-col gap-4">
              <Titulo sub="Quer um aviso quando tivermos condição para quem está começando?">Por enquanto, revenda só com CNPJ</Titulo>
              {campos}
              <div className="mt-auto">
                <Botao tipo="submit" carregando={enviando} desativado={!PAGINA_ATIVA}>{PAGINA_ATIVA ? "Quero ser avisado" : "Envio desativado (prévia)"}</Botao>
              </div>
            </form>
          )}

          {tela === "frio-enviado" && (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Check className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-extrabold text-stone-900">Anotado!</h1>
              <p className="text-stone-600">Avisamos pelo WhatsApp quando abrirmos a condição para quem está começando.</p>
              <a href={LOJA.url} className="pt-2 text-sm font-medium text-orange-600 underline underline-offset-4">Conhecer os cafés na loja</a>
            </div>
          )}

          {tela === "simulador" && tipo === "revenda" && (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <Titulo>Quanto você ganha revendendo</Titulo>
              <div className="grid grid-cols-4 gap-2">
                {PRODUTOS_REVENDA.map((p) => (
                  <button key={p.id} type="button" onClick={() => escolherProduto(p.id)} aria-pressed={p.id === produtoId} className={`rounded-xl border-2 bg-white p-1 text-center transition ${p.id === produtoId ? "border-orange-500" : "border-stone-200"}`}>
                    <div className="relative mx-auto h-12 w-full">
                      <Image src={p.imagem} alt={p.nome} fill sizes="80px" className="object-contain" />
                    </div>
                    <span className="block text-[11px] font-medium leading-tight text-stone-700">{p.nome.split(" ")[0]}</span>
                  </button>
                ))}
              </div>
              <Faixa
                rotulo={<><span>{unidade === "caixa" ? "Caixas" : "Pacotes"} por mês</span><span className="text-base font-bold text-stone-900 tabular-nums">{qtd}</span></>}
                valor={qtd} min={10} max={600} passo={5} onChange={setQtd}
              />
              <Faixa
                rotulo={<><span>Seu preço de venda (sugerido {formatarReais(produto.precoSugerido)})</span><span className="text-base font-bold text-stone-900 tabular-nums">{formatarReais(precoVenda)}</span></>}
                valor={precoVenda} min={Math.ceil(produto.precoPacote)} max={Math.ceil(produto.precoSugerido * 1.3)} passo={0.5} onChange={setPrecoVenda}
              />
              <div className="rounded-2xl bg-stone-900 px-4 py-3.5 text-white">
                <p className="text-[13px] text-stone-300">Seu lucro bruto por mês</p>
                <p className="text-[34px] font-extrabold leading-tight tracking-tight text-orange-400 tabular-nums">{formatarReais(revenda.lucro)}</p>
                <p className="text-[13px] text-stone-300">
                  {formatarReais(revenda.lucroPorPacote)} por {unidade} · margem {revenda.margemPct}% · compra {formatarReais(revenda.investimento)}
                </p>
              </div>
              <p className="text-[12px] leading-snug text-stone-500">
                {revenda.atingePedidoMinimo
                  ? revenda.freteGratis
                    ? "Frete grátis neste pedido."
                    : `Frete pelo CEP; grátis acima de ${formatarReais(CONDICOES.freteGratisAcimaDeReais)}.`
                  : `Pedido mínimo ${formatarReais(CONDICOES.pedidoMinimoReais)}, pode misturar.`}{" "}
                {CONDICOES.bonificacaoPrimeiroPedido}.
              </p>
              <div className="mt-auto">
                <Botao onClick={() => { registrar("calc_simulador_ok", { versao, tipo }); ir("formulario") }}>Quero esse lucro</Botao>
              </div>
            </div>
          )}

          {tela === "simulador" && tipo === "servico" && (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <Titulo sub={`${CAFETERIA.produto}, ${CAFETERIA.gramasPorEspresso} g por espresso.`}>Quanto custa cada xícara</Titulo>
              <Faixa
                rotulo={<><span>Xícaras por dia</span><span className="text-base font-bold text-stone-900 tabular-nums">{xicarasDia}</span></>}
                valor={xicarasDia} min={5} max={600} passo={5} onChange={setXicarasDia}
              />
              <Faixa
                rotulo={<><span>Preço da sua xícara</span><span className="text-base font-bold text-stone-900 tabular-nums">{formatarReais(precoXicara)}</span></>}
                valor={precoXicara} min={3} max={15} passo={0.5} onChange={setPrecoXicara}
              />
              <div className="rounded-2xl bg-stone-900 px-4 py-3.5 text-white">
                <p className="text-[13px] text-stone-300">Custo do café por xícara</p>
                <p className="text-[34px] font-extrabold leading-tight tracking-tight text-orange-400 tabular-nums">{formatarReais(cafeteria.custoPorXicara)}</p>
                <p className="text-[13px] text-stone-300">
                  {cafeteria.kgPorMes.toLocaleString("pt-BR")} kg por mês · {formatarReais(cafeteria.custoCafeMes)} de café
                </p>
              </div>
              <p className="text-[12px] leading-snug text-stone-500">Para provar antes, mandamos o {CAFETERIA.kitAmostra}.</p>
              <div className="mt-auto">
                <Botao onClick={() => { registrar("calc_simulador_ok", { versao, tipo }); ir("formulario") }}>Quero provar</Botao>
              </div>
            </div>
          )}

          {tela === "formulario" && (
            <form onSubmit={enviar} noValidate className="flex flex-1 flex-col gap-4">
              <Titulo sub={tipo === "servico" ? "O João, nosso consultor, manda o kit de amostra e as condições." : "O João, nosso consultor de revenda, manda a tabela e as condições."}>
                Para onde mandamos a sua tabela?
              </Titulo>
              {campos}
              <div className="mt-auto space-y-2">
                <Botao tipo="submit" carregando={enviando} desativado={!PAGINA_ATIVA}>{!PAGINA_ATIVA ? "Envio desativado (prévia)" : tipo === "servico" ? "Quero provar" : "Quero revender"}</Botao>
                <p className="text-center text-[11px] text-stone-500">
                  Usamos seus dados só para falar de revenda. <a href="/politica-de-privacidade" className="underline">Privacidade</a>
                </p>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  )
}
