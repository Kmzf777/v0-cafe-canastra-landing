// lib/atacado/politica.ts (usada por /cafeatacadogame)
// ÚNICA fonte dos números da política de revenda mostrados na landing /cafeatacadogame.
//
// ⚠️ PROVISÓRIO: a política de revenda (preço com margem, pedido mínimo, frete,
// bonificação, pagamento) AINDA NÃO foi decidida pelo Rafael e pelo Arthur.
// Todo valor marcado com `// PROVISÓRIO` é exemplo e precisa ser trocado pelo
// valor decidido antes de publicar. Mude aqui e a página inteira acompanha.
// Os mesmos números precisam valer na Valéria, no João e nos anúncios.

export interface ProdutoRevenda {
  id: string
  nome: string
  descricao: string
  imagem: string
  /** Preço que o revendedor paga por pacote. */
  precoPacote: number
  /** Preço sugerido para o revendedor vender ao consumidor (o nosso varejo como teto). */
  precoSugerido: number
  /** Como o revendedor conta: pacote (padrão) ou caixa. */
  unidade?: "pacote" | "caixa"
}

export const POLITICA_PROVISORIA = true // PROVISÓRIO: mude para false quando a política for decidida

// Página no ar só para análise (Tati): com false, o formulário NÃO envia nada ao CRM,
// o botão fica desativado e aparece o aviso "página inativa". Mude para true para ativar.
export const PAGINA_ATIVA = false

export const PRODUTOS_REVENDA: ProdutoRevenda[] = [
  {
    id: "classico-250g",
    nome: "Clássico 250 g moído",
    descricao: "Encorpado, notas de chocolate. O que mais gira.",
    imagem: "/atacado/classico-250g.jpg",
    precoPacote: 24.9, // PROVISÓRIO (tabela pública hoje: R$ 28,70)
    precoSugerido: 37.9, // PROVISÓRIO (= nosso preço no Mercado Livre)
  },
  {
    id: "suave-250g",
    nome: "Suave 250 g moído",
    descricao: "Equilibrado e adocicado, para o dia a dia.",
    imagem: "/atacado/suave-250g.jpg",
    precoPacote: 24.9, // PROVISÓRIO
    precoSugerido: 37.9, // PROVISÓRIO
  },
  {
    id: "canela-250g",
    nome: "Canela 250 g moído",
    descricao: "Café com canela, o que mais chama atenção na gôndola.",
    imagem: "/atacado/canela-250g.jpg",
    precoPacote: 24.9, // PROVISÓRIO
    precoSugerido: 37.9, // PROVISÓRIO
  },
  {
    id: "capsulas-classico",
    nome: "Cápsulas Clássico (caixa com 10)",
    descricao: "Compatíveis com Nespresso. Ticket alto, pouco espaço na gôndola.",
    imagem: "/atacado/capsulas-classico.jpg",
    unidade: "caixa",
    precoPacote: 18.7, // PROVISÓRIO (= tabela pública hoje; custo de produção R$ 15,10/caixa)
    precoSugerido: 29.9, // PROVISÓRIO: confirmar o preço de varejo das cápsulas
  },
]

export const CONDICOES = {
  pedidoMinimoReais: 500, // PROVISÓRIO (é o que a Valéria diz hoje)
  podeMisturarSabores: true, // PROVISÓRIO
  freteGratisAcimaDeReais: 2000, // PROVISÓRIO (é o que a Valéria diz hoje; abaixo, pelo CEP)
  bonificacaoPrimeiroPedido: "1 pacote grátis a cada 10 no primeiro pedido", // PROVISÓRIO (ideia do §1.4, não decidida)
  pagamento: "PIX, cartão em até 2x ou boleto à vista", // PROVISÓRIO (é o que a Valéria diz hoje)
  prazoEntrega: "calculado pelo seu CEP no fechamento", // PROVISÓRIO
  exigeCnpj: true, // PROVISÓRIO (MEI entra)
}

// Cafeteria/serviço: a conta é por xícara, não por pacote.
export const CAFETERIA = {
  produto: "Clássico 1 kg em grãos",
  precoKg: 85, // PROVISÓRIO (tabela pública hoje: R$ 97,70)
  gramasPorEspresso: 9, // receita padrão de espresso simples
  precoXicaraSugerido: 6, // PROVISÓRIO (preço médio de um espresso; o cliente ajusta no simulador)
  kitAmostra: "kit de amostra com os cafés da linha", // PROVISÓRIO (preço do kit a definir)
}

// Quem escolhe "tomar em casa" vai para a loja e não vira lead.
export const LOJA = {
  url: "https://loja.cafecanastra.com",
  freteGratisAcimaDeReais: null as number | null, // PROVISÓRIO: a definir; com null o texto não mostra valor
}

// Faixas de volume do passo 2 e quantos pacotes de 250 g o simulador começa mostrando.
export const VOLUMES = [
  { id: "ate-5kg", rotulo: "Até 5 kg", detalhe: "até 20 pacotes de 250 g", pacotesIniciais: 20, xicarasDiaIniciais: 20 },
  { id: "5-20kg", rotulo: "5 a 20 kg", detalhe: "20 a 80 pacotes", pacotesIniciais: 40, xicarasDiaIniciais: 50 },
  { id: "20-100kg", rotulo: "20 a 100 kg", detalhe: "80 a 400 pacotes", pacotesIniciais: 120, xicarasDiaIniciais: 200 },
  { id: "100kg-mais", rotulo: "Mais de 100 kg", detalhe: "mais de 400 pacotes", pacotesIniciais: 400, xicarasDiaIniciais: 450 },
] as const

export type VolumeId = (typeof VOLUMES)[number]["id"]
