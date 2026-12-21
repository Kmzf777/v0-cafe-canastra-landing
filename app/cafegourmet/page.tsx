"use client"

import Image from "next/image"
import Link from "next/link"
import HelpPopup from "@/components/help-popup"

// O botão abre o chat (HelpPopup → WhatsAppChat), que manda o lead ao CRM com origem "atacado-cafegourmet",
// derivada da rota /cafegourmet. O "atacado" no nome é o que faz o CRM abrir o card no funil "Valeria - Atacado"
// (casamento por substring em _resolve_lp_pipeline). Depois do envio, o chat leva a /obrigadocafeatacado.
const abrirChat = () => window.dispatchEvent(new Event("open-chat"))

const AVISOS = [
  "Torrado sob demanda em Uberlândia",
  "Da nossa fazenda em Pratinha/MG",
  "Nota fiscal em todo pedido",
  "Envio para todo o Brasil",
  "Primeiro pedido a partir de R$ 500",
]

function Zap() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.07.9.92-2.99-.2-.31a8.2 8.2 0 1 1 6.83 3.73Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.97-.14.16-.29.18-.53.06a6.7 6.7 0 0 1-3.32-2.9c-.25-.43.25-.4.72-1.33.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04 4.76 4.76 0 0 0 1 2.53 10.9 10.9 0 0 0 4.18 3.69c1.55.67 2.16.73 2.94.61.47-.07 1.46-.6 1.66-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  )
}

function BotaoTabela({ claro = false, className = "" }: { claro?: boolean; className?: string }) {
  return (
    <button type="button" onClick={abrirChat} className={`bt ${claro ? "bt-claro" : ""} ${className}`}>
      <Zap /> Receber a tabela do atacado
    </button>
  )
}

function Grav({ nome, className = "" }: { nome: string; className?: string }) {
  return <span className={`grav ${className}`} aria-hidden="true" style={{ "--g": `url(/gourmet/ico/${nome}.svg)` } as React.CSSProperties} />
}

/** Carimbo redondo com texto no aro, na letra larga do pacote. */
function Carimbo({ cima, baixo, meio, sub, className }: { cima: string; baixo: string; meio: string; sub?: string; className: string }) {
  return (
    <span className={className} role="img" aria-label={`${cima}, ${meio}${sub ? ` ${sub}` : ""}, ${baixo}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id={`${className}-c`} d="M32,100 A68,68 0 0 1 168,100" />
          <path id={`${className}-b`} d="M22,100 A78,78 0 0 0 178,100" />
        </defs>
        <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeWidth="4" />
        <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <text fontSize="13" textAnchor="middle" letterSpacing="1.5">
          <textPath href={`#${className}-c`} startOffset="50%">{cima}</textPath>
        </text>
        <text fontSize="13" textAnchor="middle" letterSpacing="1.5">
          <textPath href={`#${className}-b`} startOffset="50%">{baixo}</textPath>
        </text>
        <path d="M18,100 l4,-8 4,8 -4,8z M174,100 l4,-8 4,8 -4,8z" fill="currentColor" />
        <text x="100" y={sub ? 104 : 112} fontSize={meio.length > 4 ? 26 : 34} textAnchor="middle">{meio}</text>
        {sub && <text x="100" y="126" fontSize="13" textAnchor="middle" letterSpacing="1">{sub}</text>}
      </svg>
    </span>
  )
}

const PARA_QUEM = [
  {
    grav: "ramo",
    nome: "Empório e mercearia",
    texto: "O 500 g moído vai direto para a prateleira. É o café que o seu cliente leva quando quer sair do tradicional sem pesar no bolso.",
    etq: "500 g moído",
  },
  {
    grav: "espresso",
    nome: "Cafeteria e padaria",
    texto: "O 1 kg em grãos para o moinho da máquina: torra escura, corpo encorpado e crema para o espresso e o pingado do balcão.",
    etq: "1 kg em grãos",
  },
  {
    grav: "coador",
    nome: "Restaurante e hotel",
    texto: "Café forte e constante no coado do café da manhã e no fim da refeição, com reposição sem pedido mínimo depois da primeira compra.",
    etq: "Grãos ou moído",
  },
]

const FICHA: [string, string][] = [
  ["Café", "100% arábica, gourmet"],
  ["Torra", "Escura, intensidade 8"],
  ["Sabor", "Intenso, com acidez equilibrada e notas de chocolate e caramelo"],
  ["Formatos", "1 kg em grãos · 500 g torrado e moído"],
  ["Frescor", "Torrado sob demanda, para o seu pedido, em embalagem com válvula"],
]

const PERGUNTAS: [string, string][] = [
  [
    "Qual o pedido mínimo?",
    "O primeiro pedido é a partir de R$ 500, e você pode misturar o Néctar de Minas com os cafés especiais Café Canastra como quiser. Depois, a recompra não tem mínimo. Não tem contrato nem fidelidade.",
  ],
  [
    "Qual a diferença entre café gourmet e café especial?",
    "Os dois estão acima do café tradicional. O gourmet tem grãos selecionados e sabor mais marcante. O especial é avaliado por nota na escala da SCA e começa em 80 pontos; os da Café Canastra têm 84. Muita loja trabalha com os dois, para atender bolsos diferentes.",
  ],
  ["Posso provar antes de comprar?", "Pode. Fale com o nosso consultor no WhatsApp: ele explica como provar o café antes do primeiro pedido."],
  [
    "Como funciona a entrega?",
    "Enviamos para todo o Brasil. O frete é a partir de R$ 55, calculado conforme a região e o volume do pedido. Em Uberlândia, o frete é R$ 15 e não há pedido mínimo.",
  ],
  ["Quem pode comprar no atacado?", "Quem vai comercializar o café (revender ou servir), com CNPJ ou MEI. Brinde de empresa pode ser no CPF."],
  ["Como funcionam os pagamentos?", "PIX, cartão em até 2x sem juros ou boleto à vista."],
  ["Vocês emitem nota fiscal?", "Sim, emitimos NF em todo pedido, com rastreabilidade completa dos lotes."],
  ["Qual a validade do café?", "O café é torrado sob demanda, para o seu pedido. Indicamos consumo preferencial até 6 meses."],
]

const FALAS = [
  {
    texto: "Nossos clientes notaram a diferença imediatamente. O aroma é incrível e as vendas aumentaram bastante.",
    quem: "Brainer",
    onde: "Goiânia/GO",
  },
  {
    texto: "O café gira rápido e os clientes sempre elogiam. Fomos aumentando a linha de produtos e agora dispomos dela completa, foi um sucesso.",
    quem: "Petterson Amorin",
    onde: "Frederico Westphalen/RS",
  },
  {
    texto: "Atendimento excepcional e produto de qualidade. A logística deles é rápida e o João me atende muito bem. Parceria que realmente funciona.",
    quem: "Sônia Lopes",
    onde: "São Paulo/SP",
  },
]

export default function CafeGourmetPage() {
  return (
    <div className="cg">
      {/* filtros de tinta gasta (carimbo), como na loja */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
        <defs>
          <filter id="cg-tinta" x="-3%" y="-10%" width="106%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.09 0.13" numOctaves="4" seed="21" result="f" />
            <feColorMatrix in="f" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 12.3" result="m" />
            <feComposite in="d" in2="m" operator="in" />
          </filter>
          <filter id="cg-tinta-p" x="-4%" y="-10%" width="108%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.16 0.22" numOctaves="4" seed="5" result="f" />
            <feColorMatrix in="f" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 12.9" result="m" />
            <feComposite in="d" in2="m" operator="in" />
          </filter>
        </defs>
      </svg>

      <div className="letreiro" aria-label={AVISOS.join(". ")}>
        <div className="letreiro-fita" aria-hidden="true">
          {[...AVISOS, ...AVISOS, ...AVISOS, ...AVISOS].map((a, i) => (
            <span key={i}>{a}</span>
          ))}
        </div>
      </div>

      <header className="topo">
        <div className="wrap">
          <Image src="/images/logo-canastra.png" alt="Café Canastra" width={180} height={56} priority className="topo-logo" />
          <button type="button" onClick={abrirChat} className="bt topo-bt">
            Tabela <span className="so-grande">do atacado</span>
          </button>
        </div>
      </header>

      <main>
        {/* ABERTURA */}
        <section className="abre">
          <div className="wrap abre-grade">
            <div className="abre-txt">
              <span className="rotulo">Atacado para empórios, mercearias e cafeterias</span>
              <h1>Café gourmet para revender</h1>
              <p className="lead">
                <strong>Néctar de Minas</strong>, direto da torrefação da Café Canastra: 100% arábica, torra escura, em grãos ou
                moído. O gourmet que o seu cliente leva toda semana, com o preço que cabe na prateleira.
              </p>
              <ul className="losangos">
                <li>1º pedido a partir de R$ 500</li>
                <li>Sem contrato e sem fidelidade</li>
                <li>Nota fiscal em todo pedido</li>
              </ul>
              <div>
                <BotaoTabela className="bt-cheio-m" />
                <p className="bt-nota">Leva menos de 1 minuto: nome e WhatsApp.</p>
              </div>
            </div>
            <div className="abre-pacotes">
              <Image src="/gourmet/nectar-1kg-graos.jpg" alt="Café gourmet Néctar de Minas, 1 kg em grãos" width={675} height={900} priority className="p-1kg" />
              <Image src="/gourmet/nectar-500g-moido.jpg" alt="Café gourmet Néctar de Minas, 500 g moído" width={675} height={900} priority className="p-500" />
              <Carimbo className="carimbo" cima="100% ARÁBICA" baixo="TORRA ESCURA" meio="GOURMET" />
            </div>
          </div>
        </section>

        {/* NÚMEROS */}
        <section className="t-preto" aria-label="Números de quem já revende">
          <div className="wrap">
            <ul className="numeros">
              <li>
                <b>R$ 500</b>
                <span>no primeiro pedido, misturando os cafés</span>
              </li>
              <li>
                <b>1985</b>
                <span>primeiro plantio da família na Serra da Canastra</span>
              </li>
              <li>
                <b>4 de 5</b>
                <span>lojistas relataram mais vendas depois dos nossos cafés</span>
              </li>
              <li>
                <b>93%</b>
                <span>dos lojistas são parceiros há mais de 2 anos</span>
              </li>
            </ul>
          </div>
        </section>

        {/* PARA QUEM */}
        <section className="sec">
          <div className="wrap">
            <div className="cab">
              <span className="rotulo">Para quem é</span>
              <h2>Um gourmet para cada balcão</h2>
            </div>
            <ul className="cartoes cartoes-3">
              {PARA_QUEM.map((p) => (
                <li key={p.nome} className="cartao">
                  <Grav nome={p.grav} />
                  <h3>{p.nome}</h3>
                  <p>{p.texto}</p>
                  <span className="etq">{p.etq}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* O CAFÉ */}
        <section className="sec t-preto">
          <div className="wrap cafe-grade">
            <div className="cafe-foto">
              <Image src="/gourmet/frutos-cafeeiro.jpg" alt="Cafeeiro carregado na fazenda, em Minas Gerais" fill sizes="(max-width: 900px) 100vw, 40vw" />
            </div>
            <div>
              <span className="rotulo">O café</span>
              <h2 style={{ marginTop: 12 }}>Néctar de Minas Gourmet</h2>
              <p className="lead" style={{ marginTop: 16 }}>
                Plantado em Minas Gerais e torrado pela Café Canastra na nossa torrefação de Uberlândia, a mesma que torra os nossos
                cafés especiais.
              </p>
              <dl className="ficha">
                {FICHA.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div style={{ marginTop: 28 }}>
                <BotaoTabela claro className="bt-cheio-m" />
              </div>
            </div>
          </div>
        </section>

        {/* DEGRAUS */}
        <section className="sec">
          <div className="wrap">
            <div className="cab cab-centro">
              <span className="rotulo">Gourmet ou especial?</span>
              <h2>Monte a prateleira em três degraus</h2>
              <p className="lead">
                Cada degrau tem o seu cliente. No mesmo pedido, você leva o gourmet e os especiais Café Canastra e atende do
                preço de entrada ao café de origem.
              </p>
            </div>
            <div className="degraus">
              <div className="degrau">
                <span className="etq">O dia a dia</span>
                <h3>Tradicional</h3>
                <ul className="lista">
                  <li>O café de preço baixo do mercado</li>
                  <li>Mistura de grãos sem seleção</li>
                  <li>Você provavelmente já tem na loja</li>
                </ul>
              </div>
              <div className="degrau degrau-meio">
                <span className="etq">Néctar de Minas</span>
                <h3>Gourmet</h3>
                <ul className="lista">
                  <li>100% arábica, grãos selecionados</li>
                  <li>Torra escura, forte e encorpado</li>
                  <li>O primeiro passo de quem quer café melhor</li>
                </ul>
              </div>
              <div className="degrau">
                <span className="etq">Café Canastra</span>
                <h3>Especial</h3>
                <ul className="lista">
                  <li>84 pontos na escala SCA (especial é a partir de 80)</li>
                  <li>Clássico, Suave, Canela e Microlote</li>
                  <li>Para o cliente que paga por café de origem</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ORIGEM */}
        <section className="origem" aria-labelledby="h-origem">
          <Image src="/gourmet/cafezal-fazenda.jpg" alt="Cafezal da Fazenda Divinéia, em Pratinha, Minas Gerais" fill sizes="100vw" />
          <Carimbo className="origem-selo" cima="FAZENDA DIVINÉIA" baixo="PRATINHA · MG" meio="1985" sub="DESDE" />
          <div className="wrap">
            <span className="rotulo">Da fazenda à sua prateleira</span>
            <h2 id="h-origem">A mesma família planta, colhe e torra</h2>
            <p className="lead">
              Lavoura na Serra da Canastra, torra em Uberlândia e entrega para todo o país. Você compra de quem faz o café, sem
              distribuidor no meio.
            </p>
          </div>
        </section>

        {/* COMO COMPRAR */}
        <section className="sec t-folha">
          <div className="wrap">
            <div className="cab">
              <span className="rotulo">Como comprar</span>
              <h2>Do primeiro contato à gôndola em 3 passos</h2>
            </div>
            <ol className="passos">
              <li>
                <h3>Peça a tabela</h3>
                <p>Deixe seu nome e WhatsApp. O nosso consultor manda a tabela do atacado e tira as dúvidas.</p>
              </li>
              <li>
                <h3>Monte o pedido</h3>
                <p>A partir de R$ 500, misturando o gourmet e os especiais como quiser. Pagamento em PIX, cartão ou boleto.</p>
              </li>
              <li>
                <h3>Receba com nota</h3>
                <p>Torramos para o seu pedido e enviamos para todo o Brasil, com nota fiscal e lote rastreado.</p>
              </li>
            </ol>
            <div style={{ marginTop: 36 }}>
              <BotaoTabela className="bt-cheio-m" />
            </div>
          </div>
        </section>

        {/* DEPOIMENTOS */}
        <section className="sec">
          <div className="wrap">
            <div className="cab">
              <span className="rotulo">Quem já revende</span>
              <h2>Lojistas que voltam a comprar</h2>
            </div>
            <ul className="falas">
              {FALAS.map((f) => (
                <li key={f.quem} className="fala">
                  <blockquote>{f.texto}</blockquote>
                  <cite>
                    {f.quem} · {f.onde}
                  </cite>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PERGUNTAS */}
        <section className="sec t-folha">
          <div className="wrap">
            <div className="cab cab-centro">
              <span className="rotulo">Perguntas</span>
              <h2>Antes de pedir</h2>
            </div>
            <div className="faq">
              {PERGUNTAS.map(([q, r]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* FIM */}
        <section className="sec t-vermelho fim">
          <div className="wrap">
            <h2>Coloque um gourmet que gira na sua loja</h2>
            <p className="lead">Receba a tabela do atacado no WhatsApp e monte o primeiro pedido a partir de R$ 500.</p>
            <BotaoTabela claro className="bt-cheio-m" />
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="wrap">
          <div className="rodape-grade">
            <div>
              <Image src="/images/logo-canastra.png" alt="Café Canastra" width={150} height={47} style={{ width: 130, marginBottom: 14 }} />
              <p>A gente planta, colhe e torra. Néctar de Minas Gourmet e os cafés especiais Café Canastra.</p>
            </div>
            <div>
              <h4>Empresa</h4>
              <p>Boaventura Cafés Especiais Ltda</p>
              <p>CNPJ 24.252.228/0001-37</p>
              <p>comercial@cafecanastra.com</p>
            </div>
            <div>
              <h4>Onde estamos</h4>
              <p>Fazenda Divinéia: Rodovia LMG-827, km 15, Pratinha/MG</p>
              <p>Torrefação: Rua Nivaldo Guerreiro Nunes, 701, Distrito Industrial, Uberlândia/MG</p>
            </div>
          </div>
          <div className="rodape-pe">
            <span suppressHydrationWarning>© {new Date().getFullYear()} Café Canastra. Da fazenda à xícara.</span>
            <Link href="/politica-de-privacidade">Política de privacidade</Link>
          </div>
        </div>
      </footer>

      <HelpPopup />
    </div>
  )
}
