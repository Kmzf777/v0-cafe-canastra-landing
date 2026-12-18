"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  Coffee,
  Award,
  TrendingUp,
  BadgeCheck,
  Truck,
  Star,
  Check,
  CircleDollarSign,
  Timer,
  CheckCircle,
  Trophy,
  Heart,
  Play,
  Store,
  Package,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import HelpPopup from "@/components/help-popup"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import ProductCarousel from "@/components/product-carousel"

const WHATSAPP_URL = "https://wa.me/553492009777?text=Ol%C3%A1%2C%20quero%20a%20tabela%20de%20pre%C3%A7os%20do%20atacado%20Caf%C3%A9%20Canastra.%20Poderia%20me%20ajudar%3F"

export default function CafeAtacadoPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [showReplay, setShowReplay] = useState(false)
  const [showStartOverlay, setShowStartOverlay] = useState(true)
  const [posterUrl, setPosterUrl] = useState<string | undefined>(undefined)

  // Iniciar pausado: sem efeitos de autoplay/som automático

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    let canceled = false

    const captureFirstFrame = () => {
      try {
        const width = el.videoWidth
        const height = el.videoHeight
        if (!width || !height) return
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.drawImage(el, 0, 0, width, height)
        const url = canvas.toDataURL('image/jpeg', 0.8)
        if (!canceled) setPosterUrl(url)
      } catch {}
    }

    const onLoadedMetadata = () => {
      try {
        // Garantir que o primeiro frame esteja disponível
        el.currentTime = 0
      } catch {}
    }

    const onLoadedData = () => {
      captureFirstFrame()
    }

    el.addEventListener('loadedmetadata', onLoadedMetadata)
    el.addEventListener('loadeddata', onLoadedData)

    return () => {
      canceled = true
      el.removeEventListener('loadedmetadata', onLoadedMetadata)
      el.removeEventListener('loadeddata', onLoadedData)
    }
  }, [])

  const handleReplay = () => {
    setShowReplay(false)
    const el = videoRef.current
    if (el) {
      try {
        el.currentTime = 0
        el.defaultMuted = false
        el.muted = false
        el.volume = 1
        el.play()
      } catch {}
    }
  }

  const handleStartWatching = () => {
    setShowStartOverlay(false)
    const el = videoRef.current
    if (el) {
      try {
        el.defaultMuted = false
        el.muted = false
        el.volume = 1
        el.play()
      } catch {}
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* HERO: vídeo 9:16 + branding e CTA na mesma seção, mobile-first */}
      <section className="relative w-full bg-gradient-to-b from-white to-orange-50/40">
        <div className="container mx-auto px-4 pt-6 pb-10 md:py-16 md:min-h-[80vh] grid md:grid-cols-2 items-center gap-8">
          {/* Bloco de texto/branding: no mobile fica acima do vídeo; no desktop ao lado */}
          <div className="order-1 md:order-2 text-center md:text-left">
            <Image
              src="/images/logo-canastra.png"
              alt="Café Canastra"
              width={180}
              height={56}
              priority
              className="mx-auto md:mx-0 select-none"
            />
            {/* Para quem é: empório primeiro, sem deixar a cafeteria de fora */}
            <p className="mt-4 inline-block rounded-full bg-orange-50 px-3 py-1 text-xs md:text-sm font-semibold text-orange-700 ring-1 ring-orange-200">
              Para empórios, mercearias e cafeterias
            </p>
            {/* Título para mobile com texto solicitado */}
            <h1 className="mt-3 text-3xl font-bold text-gray-800 leading-tight md:hidden">
              Mais lucro com <span className="text-orange-500">cafés especiais</span> direto da Canastra
            </h1>
            {/* Mínimo visível antes do vídeo no mobile */}
            <p className="mt-3 text-sm font-semibold text-gray-700 md:hidden">
              Primeiro pedido a partir de <span className="text-orange-600">R$ 500</span>, misturando os cafés
            </p>
            {/* Título original mantido para desktop */}
            <h1 className="mt-3 hidden md:block md:text-4xl font-bold text-gray-800 leading-tight">
              Mais lucro com <span className="text-orange-500">cafés especiais</span> direto da Canastra
            </h1>

            {/* Conteúdo, CTA e diferenciais: visível apenas no desktop nesta coluna */}
            <p className="mt-2 hidden md:block text-gray-600 md:text-lg">Café especial de 84 pontos, direto da fazenda, pronto para a prateleira e para o balcão. Primeiro pedido a partir de R$ 500.</p>

            <div className="mt-6 hidden md:block">
              <Button
                onClick={() => window.dispatchEvent(new Event('open-chat'))}
                className="bg-[#25D366] hover:bg-[#1EBE5C] text-white font-bold text-xl px-12 py-6 rounded-full shadow-xl"
              >
                Comprar no Atacado
              </Button>
            </div>

            {/* Micro-diferenciais apenas no desktop nesta coluna */}
            <div className="mt-6 hidden md:flex flex-wrap justify-center md:justify-start gap-3 text-sm">
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm ring-1 ring-black/5">
                <BadgeCheck className="w-4 h-4 text-orange-500" /> 84 pontos SCA
              </div>
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm ring-1 ring-black/5">
                <Store className="w-4 h-4 text-orange-500" /> Pronto para a gôndola
              </div>
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm ring-1 ring-black/5">
                <TrendingUp className="w-4 h-4 text-orange-500" /> 1º pedido a partir de R$ 500
              </div>
            </div>
          </div>

          {/* Bloco do vídeo (sem overlays): no mobile fica abaixo do título; no desktop na coluna ao lado */}
          <div className="order-2 md:order-1 flex justify-center">
            <div className="w-full max-w-[360px] md:w-[320px] md:max-w-none mt-0">
              <AspectRatio ratio={9 / 16}>
                <div className="relative w-full h-full">
                  <video
                    ref={videoRef}
                    className="absolute inset-0 w-full h-full object-cover rounded-2xl shadow-2xl ring-1 ring-black/10 bg-black"
                    // Sem autoplay e sem muted: inicia pausado
                    playsInline
                    preload="metadata"
                    poster={posterUrl}
                    onEnded={() => setShowReplay(true)}
                    onPlay={() => setShowReplay(false)}
                  >
                    <source src="/lv_0_20251112105610.mp4" type="video/mp4" />
                    Seu navegador não suporta o vídeo.
                  </video>

                  {/* Botão de Assistir sobre o vídeo quando está pausado inicialmente */}
                  {showStartOverlay && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/30">
                      <Button
                        onClick={handleStartWatching}
                        aria-label="Assistir vídeo"
                        className="rounded-full w-16 h-16 md:w-20 md:h-20 p-0 bg-white/90 hover:bg-white text-orange-600 shadow-2xl border border-white/70"
                      >
                        <Play className="w-8 h-8 md:w-10 md:h-10" />
                      </Button>
                    </div>
                  )}

                  {showReplay && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Button
                        onClick={handleReplay}
                        className="bg-black/60 hover:bg-black/70 text-white backdrop-blur-sm px-6 py-3 rounded-full shadow-lg"
                      >
                        Ver novamente
                      </Button>
                    </div>
                  )}
                </div>
              </AspectRatio>
            </div>
          </div>

          {/* Conteúdo, CTA e diferenciais posicionados abaixo do vídeo no mobile */}
          <div className="order-3 md:hidden text-center">
            <p className="mt-4 text-gray-600">Café especial de 84 pontos, direto da fazenda, pronto para a prateleira e para o balcão. Primeiro pedido a partir de R$ 500.</p>

            <div className="mt-6">
              <Button
                onClick={() => window.dispatchEvent(new Event('open-chat'))}
                className="w-full bg-[#25D366] hover:bg-[#1EBE5C] text-white font-bold text-lg py-6 rounded-full shadow-xl"
              >
                Comprar no Atacado
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm ring-1 ring-black/5">
                <BadgeCheck className="w-4 h-4 text-orange-500" /> 84 pontos SCA
              </div>
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm ring-1 ring-black/5">
                <Store className="w-4 h-4 text-orange-500" /> Pronto para a gôndola
              </div>
              <div className="flex items-center gap-2 bg-white rounded-full px-3 py-2 shadow-sm ring-1 ring-black/5">
                <TrendingUp className="w-4 h-4 text-orange-500" /> 1º pedido a partir de R$ 500
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROVA SOCIAL: replicada da página /graocafeteria */}
      <section className="py-12 md:py-20 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-center text-gray-800 mb-8 md:mb-16 px-2">
            Nosso café <span className="text-orange-500">fideliza</span> o seu cliente!
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-0 rounded-3xl p-6 md:p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <CardContent className="p-0">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg">
                  <CheckCircle className="w-8 h-8 md:w-10 md:h-10 text-white" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-orange-600 mb-3 md:mb-4">4 a cada 5</div>
                <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                  lojistas relataram aumento nas vendas após usarem nosso café
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-0 rounded-3xl p-6 md:p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <CardContent className="p-0">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg">
                  <Trophy className="w-8 h-8 md:w-10 md:h-10 text-white" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-orange-600 mb-3 md:mb-4">Nº 1</div>
                <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                  Líder de vendas entre os cafés especiais, nos pontos onde estamos
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-0 rounded-3xl p-6 md:p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
              <CardContent className="p-0">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-lg">
                  <Heart className="w-8 h-8 md:w-10 md:h-10 text-white" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-orange-600 mb-3 md:mb-4">93%</div>
                <p className="text-sm md:text-base text-gray-700 leading-relaxed">
                  dos lojistas são nossos parceiros há mais de 2 anos
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* PRATELEIRA: o que o empório coloca na gôndola (fotos reais do catálogo) */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-3 px-2">
            Pronto para a <span className="text-orange-500">prateleira</span> da sua loja
          </h2>
          <p className="text-center text-gray-600 md:text-lg max-w-2xl mx-auto mb-8 md:mb-12">
            Embalagens de café especial que chamam atenção na gôndola, com código de barras e nota fiscal.
            No primeiro pedido você mistura os sabores como quiser.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-5xl mx-auto">
            {[
              { src: "/atacado/classico-250g.jpg", nome: "Clássico 250 g", texto: "Encorpado, notas de chocolate. O que mais gira." },
              { src: "/atacado/suave-250g.jpg", nome: "Suave 250 g", texto: "Equilibrado e adocicado, para o dia a dia." },
              { src: "/atacado/canela-250g.jpg", nome: "Canela 250 g", texto: "Café com canela, o que mais chama atenção." },
              { src: "/atacado/capsulas-classico.jpg", nome: "Cápsulas (caixa com 10)", texto: "Compatíveis com Nespresso. Pouco espaço, ticket alto." },
            ].map((p) => (
              <Card key={p.src} className="bg-white border-0 rounded-2xl shadow-lg overflow-hidden">
                <div className="relative aspect-[3/4] bg-white">
                  <Image src={p.src} alt={`Café Canastra ${p.nome}`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-contain" />
                </div>
                <CardContent className="p-4">
                  <h3 className="font-bold text-gray-800 text-sm md:text-base">{p.nome}</h3>
                  <p className="text-gray-600 text-xs md:text-sm mt-1">{p.texto}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <p className="text-center text-sm font-semibold uppercase tracking-wide text-gray-500 mt-12 mb-6">
            Lojas que já vendem Café Canastra
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 max-w-4xl mx-auto">
            {[
              { src: "/images/filho-de-minas-logo.png", alt: "Filho de Minas" },
              { src: "/images/divina-terra-logo.png", alt: "Divina Terra" },
              { src: "/images/banca-43-logo.png", alt: "Banca 43" },
              { src: "/images/emporio-bahamas-logo.png", alt: "Empório Bahamas" },
            ].map((l) => (
              <div key={l.src} className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-4 flex items-center justify-center">
                <Image src={l.src} alt={l.alt} width={120} height={60} className="mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUTOS: carrossel substituto */}
      <section className="py-0" id="produtos">
        <ProductCarousel />
      </section>

      {/* DIFERENCIAIS */}
      <section className="py-14 bg-gradient-to-br from-orange-50 to-amber-100">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-8">
            Por que escolher <span className="text-orange-500">Café Canastra</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 max-w-4xl mx-auto">
            {[
              { icon: Truck, title: "Logística rápida", text: "Entregamos em todo o país" },
              { icon: Coffee, title: "Torras sob demanda", text: "Café sempre fresco na prateleira e no balcão" },
              { icon: Package, title: "Mix para a sua loja", text: "Moído, cápsulas e o que mais gira na sua região" },
              { icon: TrendingUp, title: "Café de 84 pontos", text: "100% arábica especial" },
              { icon: Award, title: "Direto da Serra da Canastra", text: "Sem intermediários" },
              { icon: BadgeCheck, title: "Rastreabilidade", text: "Qualidade garantida do produtor" },
            ].map(({ icon: Icon, title, text }, i) => (
              <Card key={i} className="bg-white border-0 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6 flex items-start gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                    <p className="text-gray-600">{text}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* DEPOIMENTOS */}
      <section className="py-14 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-8">
            Quem já usa, <span className="text-orange-500">aprova</span>
          </h2>
          <div className="max-w-3xl mx-auto">
            <Carousel className="w-full" opts={{ align: "start", loop: true }}>
              <CarouselContent>
                {[
                  {
                    text:
                      "O café gira rápido e os clientes sempre elogiam. Fomos aumentando a linha de produtos e agora dispomos dela completa, foi um sucesso.",
                    author: "Petterson Amorin – Frederico Westphalen/RS",
                  },
                  {
                    text:
                      "Nossos clientes notaram a diferença imediatamente. O aroma é incrível e as vendas aumentaram bastante.",
                    author: "Brainer – Goiânia/GO",
                  },
                  {
                    text:
                      "Atendimento excepcional e produto de qualidade. A logística deles é rápida e o João me atende muito bem. Parceria que realmente funciona.",
                    author: "Sônia Lopes – São Paulo/SP",
                  },
                ].map((t, i) => (
                  <CarouselItem key={i}>
                    <Card className="bg-white border-0 rounded-2xl shadow-lg">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-1 text-yellow-500 mb-3">
                          {[...Array(5)].map((_, s) => (
                            <Star key={s} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                          ))}
                        </div>
                        <p className="text-gray-700 text-sm md:text-base">{t.text}</p>
                        {t.author && (
                          <p className="mt-3 text-gray-500 text-sm">— {t.author}</p>
                        )}
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="border-0 bg-white shadow-md" />
              <CarouselNext className="border-0 bg-white shadow-md" />
            </Carousel>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-8">Dúvidas frequentes</h2>
          <div className="max-w-2xl mx-auto">
            <Accordion type="single" collapsible className="space-y-2">
              <AccordionItem value="item-1">
                <AccordionTrigger>Qual o pedido mínimo?</AccordionTrigger>
                <AccordionContent>
                  O primeiro pedido é a partir de R$ 500, e você pode misturar os cafés como quiser. Depois, a recompra não tem mínimo.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Como funciona a entrega?</AccordionTrigger>
                <AccordionContent>
                  Enviamos para todo o Brasil. O frete é a partir de R$ 55, calculado pelo João conforme a região e o volume do pedido. Em Uberlândia, o frete é R$ 15 e não há pedido mínimo.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3">
                <AccordionTrigger>Posso experimentar antes de comprar?</AccordionTrigger>
                <AccordionContent>
                  Fale com o nosso consultor: ele explica como provar o café antes do primeiro pedido.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4">
                <AccordionTrigger>Qual a validade do café?</AccordionTrigger>
                <AccordionContent>
                  Lotes frescos e torras sob demanda garantem excelente validade. Indicamos consumo preferencial até 6 meses.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-5">
                <AccordionTrigger>Como funcionam os pagamentos?</AccordionTrigger>
                <AccordionContent>
                  PIX, cartão em até 2x sem juros ou boleto à vista.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-7">
                <AccordionTrigger>Quem pode comprar no atacado?</AccordionTrigger>
                <AccordionContent>
                  Quem vai comercializar o café (revender ou servir), com CNPJ ou MEI. Brinde de empresa pode ser no CPF.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-8">
                <AccordionTrigger>Serve para revender em empório e mercearia?</AccordionTrigger>
                <AccordionContent>
                  Sim. Os pacotes de 250 g e as cápsulas chegam prontos para a gôndola, com código de barras e nota fiscal. O nosso consultor ajuda a escolher o mix para a sua loja.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-6">
                <AccordionTrigger>Vocês emitem nota fiscal?</AccordionTrigger>
                <AccordionContent>
                  Sim, emitimos NF com rastreabilidade completa dos lotes.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="py-16 bg-gradient-to-br from-orange-500 to-orange-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Pronto para vender Café Canastra?</h2>
          <p className="text-white/90 mb-6">Fale com nosso time agora. Resposta em segundos.</p>
          <Button
            onClick={() => window.dispatchEvent(new Event('open-chat'))}
            className="bg-white text-orange-700 hover:bg-white/90 font-bold text-lg px-12 py-6 rounded-full shadow-xl"
          >
            📲 Chamar no WhatsApp
          </Button>
        </div>
      </section>

      {/* FOOTER minimalista (cores e tipografia alinhadas) */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center mb-8">
            <Image
              src="/images/logo-canastra.png"
              alt="Café Canastra"
              width={150}
              height={90}
              className="mx-auto mb-6 filter invert"
            />
            <p className="text-gray-400 mb-2 text-lg">Café Canastra</p>
            <p className="text-gray-500 text-sm">Cafés Especiais da Serra da Canastra</p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-400 text-sm">
            <div className="space-y-3">
              <div className="flex items-start">
                <BadgeCheck className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5 text-orange-400" />
                <p>Boaventura Cafés Especiais Ltda - CNPJ 24.252.228/0001-37</p>
              </div>
              <div className="flex items-start">
                <Truck className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5 text-orange-400" />
                <p>Fazenda Divineia: Rodovia LMG-827, km 15, Pratinha/MG (Serra da Canastra)</p>
              </div>
              <div className="flex items-start">
                <Truck className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5 text-orange-400" />
                <p>Torrefação: Rua Nivaldo Guerreiro Nunes, 701 - Distrito Industrial - Uberlândia/MG</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center">
                <Award className="w-5 h-5 mr-2 flex-shrink-0 text-orange-400" />
                <p>Email: comercial@cafecanastra.com</p>
              </div>
            </div>
          </div>

          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-gray-500 text-sm">
              <span suppressHydrationWarning>© {new Date().getFullYear()} Café Canastra. Todos os direitos reservados.</span>
            </p>
            <p className="mt-2 text-gray-500 text-sm">
              <Link href="/politica-de-privacidade" className="hover:text-orange-400 underline underline-offset-2">
                Política de Privacidade
              </Link>
            </p>
          </div>
        </div>
      </footer>

      {/* Popup de ajuda e chat WhatsApp */}
      <HelpPopup />
    </div>
  )
}