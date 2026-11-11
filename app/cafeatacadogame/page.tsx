import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, CalendarClock, CreditCard, Gift, MapPin, Package, Star, Truck } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import CalculadoraLucro from "@/components/atacado/calculadora-lucro"
import { CONDICOES, POLITICA_PROVISORIA, PRODUTOS_REVENDA } from "@/lib/atacado/politica"
import { formatarReais } from "@/lib/atacado/calculo"

const DEPOIMENTOS = [
  {
    texto: "Nossos clientes notaram a diferença imediatamente. O aroma é incrível e as vendas aumentaram bastante.",
    autor: "Brainer, Goiânia/GO",
  },
  {
    texto:
      "O café gira rápido e os clientes sempre elogiam. Fomos aumentando a linha de produtos e agora temos ela completa.",
    autor: "Petterson Amorin, Frederico Westphalen/RS",
  },
  {
    texto: "Atendimento excepcional e produto de qualidade. A logística é rápida e o João me atende muito bem.",
    autor: "Sônia Lopes, São Paulo/SP",
  },
]

const CONDICOES_LISTA = [
  {
    icone: Package,
    titulo: "Pedido mínimo",
    texto: `${formatarReais(CONDICOES.pedidoMinimoReais)}${CONDICOES.podeMisturarSabores ? ", pode misturar sabores" : ""}`,
  },
  {
    icone: Truck,
    titulo: "Frete",
    texto: `Grátis a partir de ${formatarReais(CONDICOES.freteGratisAcimaDeReais)}; abaixo, pelo seu CEP`,
  },
  { icone: Gift, titulo: "Primeiro pedido", texto: CONDICOES.bonificacaoPrimeiroPedido },
  { icone: CreditCard, titulo: "Pagamento", texto: CONDICOES.pagamento },
  { icone: CalendarClock, titulo: "Prazo de entrega", texto: CONDICOES.prazoEntrega },
  { icone: BadgeCheck, titulo: "Nota fiscal", texto: "Para CNPJ, MEI incluído" },
]

export default function CafeAtacadoPage() {
  return (
    <div className="min-h-screen bg-[#faf6f0] text-stone-900">
      {POLITICA_PROVISORIA && (
        <div className="bg-yellow-300 px-4 py-2 text-center text-xs font-semibold text-yellow-950">
          PRÉVIA INTERNA · preços e condições são exemplos provisórios (lib/atacado/politica.ts) · não publicar
        </div>
      )}

      {/* TOPO + CALCULADORA */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-orange-200/40 blur-3xl" />
        <div className="container relative mx-auto grid gap-5 px-4 pt-4 pb-12 md:grid-cols-[1fr_minmax(0,480px)] md:items-start md:gap-12 md:pt-12 md:pb-20">
          <div className="md:pt-6">
            <Image src="/images/logo-canastra.png" alt="Café Canastra" width={150} height={47} priority className="h-14 w-auto select-none md:h-20" />
            <h1 className="mt-4 text-[1.6rem] font-extrabold leading-[1.15] tracking-tight md:mt-6 md:text-5xl">
              Café especial da Serra da Canastra para revender.{" "}
              <span className="text-orange-600">Veja quanto você ganha por pacote.</span>
            </h1>
            <p className="mt-3 text-base text-stone-600 md:mt-4 md:text-xl">
              Café da nossa fazenda, em Pratinha/MG. Para lojas, empórios, mercados e cafeterias com CNPJ.
            </p>
            <a
              href="#calculadora"
              className="mt-6 hidden items-center gap-2 rounded-full bg-orange-500 px-8 py-4 text-lg font-bold text-white shadow-lg shadow-orange-500/25 transition hover:bg-orange-600 md:inline-flex"
            >
              Calcular meu lucro
            </a>
            <div className="mt-8 hidden md:block">
              <Image
                src="/atacado/kit-3-sabores.jpg"
                alt="Café Canastra Clássico, Suave e Canela, pacotes de 250 g"
                width={675}
                height={900}
                className="w-full max-w-sm rounded-3xl mix-blend-multiply"
              />
            </div>
          </div>

          <CalculadoraLucro />
        </div>
      </section>

      {/* A LINHA PARA REVENDA */}
      <section className="bg-white py-14 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold md:text-4xl">A linha para a sua gôndola</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-stone-600">
            Pacotes de 250 g, café especial SCA 80+. Você pode misturar os sabores no mesmo pedido.
          </p>
          <div className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {PRODUTOS_REVENDA.map((p) => (
              <div key={p.id} className="rounded-2xl bg-[#faf6f0] p-4 text-center">
                <Image src={p.imagem} alt={p.nome} width={675} height={900} className="mx-auto h-44 w-auto mix-blend-multiply md:h-56" />
                <h3 className="mt-3 font-bold leading-tight">{p.nome}</h3>
                <p className="mt-1 text-sm text-stone-600">{p.descricao}</p>
                <p className="mt-3 text-sm">
                  <span className="text-stone-500">Preço sugerido de venda </span>
                  <span className="font-semibold">{formatarReais(p.precoSugerido)}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONDIÇÕES */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold md:text-4xl">Condições para revenda</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-stone-600">As mesmas aqui, no WhatsApp e com o João.</p>
          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {CONDICOES_LISTA.map(({ icone: Icone, titulo, texto }) => (
              <div key={titulo} className="flex items-start gap-3 rounded-2xl bg-white p-5 ring-1 ring-stone-900/5">
                <Icone className="mt-0.5 h-5 w-5 flex-shrink-0 text-orange-600" />
                <div>
                  <p className="font-semibold">{titulo}</p>
                  <p className="mt-0.5 text-sm text-stone-600">{texto}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROVA */}
      <section className="bg-stone-900 py-14 text-white md:py-20">
        <div className="container mx-auto grid max-w-5xl items-center gap-10 px-4 md:grid-cols-[320px_1fr]">
          <div className="mx-auto w-full max-w-[300px]">
            <video
              className="aspect-[9/16] w-full rounded-2xl bg-black object-cover shadow-2xl"
              controls
              playsInline
              preload="metadata"
            >
              <source src="/lv_0_20251112105610.mp4" type="video/mp4" />
            </video>
          </div>
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Quem revende, volta a pedir</h2>
            <p className="mt-3 text-stone-300">93% dos lojistas são nossos parceiros há mais de 2 anos.</p>
            <div className="mt-8 space-y-4">
              {DEPOIMENTOS.map((d) => (
                <figure key={d.autor} className="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
                  <div className="flex gap-0.5 text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400" />
                    ))}
                  </div>
                  <blockquote className="mt-2 text-stone-100">{d.texto}</blockquote>
                  <figcaption className="mt-2 text-sm text-stone-400">{d.autor}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DÚVIDAS */}
      <section className="py-14 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-center text-3xl font-bold md:text-4xl">Dúvidas frequentes</h2>
          <div className="mx-auto mt-8 max-w-2xl">
            <Accordion type="single" collapsible className="space-y-2">
              <AccordionItem value="minimo">
                <AccordionTrigger>Qual o pedido mínimo?</AccordionTrigger>
                <AccordionContent>
                  {formatarReais(CONDICOES.pedidoMinimoReais)}
                  {CONDICOES.podeMisturarSabores ? ", e você pode misturar os sabores." : "."}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="frete">
                <AccordionTrigger>Como funciona a entrega?</AccordionTrigger>
                <AccordionContent>
                  Enviamos para todo o Brasil. O frete é grátis a partir de {formatarReais(CONDICOES.freteGratisAcimaDeReais)};
                  abaixo disso, calculamos pelo seu CEP. Prazo: {CONDICOES.prazoEntrega}.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="cnpj">
                <AccordionTrigger>Preciso ter CNPJ?</AccordionTrigger>
                <AccordionContent>Sim, vendemos para revenda e serviço com nota fiscal para CNPJ. MEI também pode comprar.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="amostra">
                <AccordionTrigger>Posso provar antes do primeiro pedido?</AccordionTrigger>
                <AccordionContent>Sim. Temos kit de amostra; o João explica como pedir.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="validade">
                <AccordionTrigger>Qual a validade do café?</AccordionTrigger>
                <AccordionContent>Torramos sob demanda. Indicamos consumo preferencial em até 6 meses.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="pagamento">
                <AccordionTrigger>Como posso pagar?</AccordionTrigger>
                <AccordionContent>{CONDICOES.pagamento}.</AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* FECHAMENTO */}
      <section className="bg-orange-500 py-14 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Faça a conta da sua loja</h2>
          <p className="mt-2 text-white/90">Três perguntas e você vê o lucro do mês. Sem compromisso.</p>
          <a
            href="#calculadora"
            className="mt-6 inline-block rounded-full bg-white px-10 py-4 text-lg font-bold text-orange-700 shadow-xl transition hover:bg-white/90"
          >
            Calcular meu lucro
          </a>
        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="bg-stone-950 py-12 text-sm text-stone-400">
        <div className="container mx-auto grid max-w-4xl gap-6 px-4 md:grid-cols-2">
          <div className="space-y-3">
            <Image src="/images/logo-canastra.png" alt="Café Canastra" width={130} height={40} className="invert" />
            <p className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-orange-400" />
              Boaventura Cafés Especiais Ltda, CNPJ 24.252.228/0001-37
            </p>
          </div>
          <div className="space-y-3">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-orange-400" />
              Fazenda Divineia: Rodovia LMG-827, km 15, Pratinha/MG (Serra da Canastra)
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-orange-400" />
              Torrefação: Rua Nivaldo Guerreiro Nunes, 701, Distrito Industrial, Uberlândia/MG
            </p>
            <p>comercial@cafecanastra.com</p>
          </div>
        </div>
        <div className="container mx-auto mt-8 border-t border-stone-800 px-4 pt-6 text-center">
          <p suppressHydrationWarning>© {new Date().getFullYear()} Café Canastra.</p>
          <Link href="/politica-de-privacidade" className="mt-2 inline-block underline underline-offset-2 hover:text-orange-400">
            Política de Privacidade
          </Link>
        </div>
      </footer>
    </div>
  )
}
