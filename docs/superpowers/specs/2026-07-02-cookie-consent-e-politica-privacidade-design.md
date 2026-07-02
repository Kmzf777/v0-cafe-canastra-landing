# Banner de Cookies + Página de Política de Privacidade — Design

**Data:** 2026-07-02
**Projeto:** Site Café Canastra (atacado) — Next.js 15 (App Router)

## Objetivo

Adicionar (1) um banner de consentimento de cookies exibido em todas as páginas
do site e (2) uma página de Política de Privacidade acessível a partir do banner
e dos rodapés.

## Decisões (definidas no brainstorming)

- **Comportamento do banner:** apenas informativo. Registra a escolha do usuário
  em `localStorage`, mas o Google Tag Manager continua carregando normalmente
  para todos (não há bloqueio de rastreamento).
- **Conteúdo da política:** texto LGPD adaptado ao Café Canastra (não cópia
  literal de terceiros), usando os dados reais já presentes no site.
- **Visual do banner:** botão principal "Aceitar tudo" em laranja da marca
  (`orange-500`), card escuro arredondado no **canto inferior esquerdo**, como
  na imagem de referência.

## Dados reais do site (reutilizados)

- Controlador: **Boaventura Cafés Especiais Ltda** — CNPJ 24.252.228/0001-37
- Endereços: Fazenda Divineia (Pratinha/Medeiros-MG) e Torrefação
  (Rua Nivaldo Guerreiro Nunes, 701 - Distrito Industrial - Uberlândia/MG)
- Contato: **comercial@cafecanastra.com**
- Rastreamento: Google Tag Manager (`GTM-PX8PWW6`) no `app/layout.tsx`

## Componentes

### 1. `components/cookie-consent.tsx` (novo)

- Client component (`"use client"`).
- Estado de visibilidade controlado por `useState` + `useEffect` que lê a chave
  `cookie-consent` do `localStorage` no mount.
  - Se a chave existir (`"accepted"` ou `"rejected"`), o banner **não** aparece.
  - Se não existir, o banner aparece.
- Evita flash/erro de hidratação: começa oculto e só decide exibir após o
  `useEffect` no cliente.
- Layout: card escuro (`bg-gray-900`/`bg-neutral-900`), cantos arredondados,
  sombra, largura máx. ~28rem, posicionado `fixed bottom-4 left-4 z-50`
  (responsivo: em telas pequenas, margens laterais para não estourar).
- Texto: idêntico ao da referência —
  "Valorizamos sua privacidade. Utilizamos cookies para aprimorar sua
  experiência de navegação, exibir anúncios ou conteúdo personalizado e analisar
  nosso tráfego. Ao clicar em 'Aceitar todos', você concorda com nosso uso de
  cookies." + link **"Saber mais"** → `/politica-de-privacidade`.
- Botões:
  - **"Aceitar todos"** — `bg-orange-500 hover:bg-orange-600`, texto branco.
    Grava `localStorage.setItem("cookie-consent", "accepted")` e fecha.
  - **"Rejeitar"** — botão de texto/ghost. Grava
    `localStorage.setItem("cookie-consent", "rejected")` e fecha.
- Sem dependências novas; usa Tailwind já presente. Pode usar `lucide-react`
  para ícone (opcional).

### 2. `app/politica-de-privacidade/page.tsx` (novo)

- Página estática (pode ser server component; sem estado).
- Estrutura visual consistente com o site:
  - Cabeçalho simples com logo (`/images/logo-canastra.png`) e link de volta
    para `/terceirizacaocafe` (página principal).
  - Corpo com tipografia legível (container centralizado, `max-w-3xl`).
  - Rodapé escuro reutilizando o mesmo padrão visual das outras páginas
    (logo invertido, dados da empresa, copyright).
- Conteúdo (seções LGPD, texto original adaptado):
  1. Introdução / quem somos (controlador + CNPJ).
  2. Quais dados coletamos (dados de navegação, cookies; dados de contato
     enviados via formulários/WhatsApp quando o usuário nos aciona).
  3. Cookies e tecnologias de rastreamento (explica GTM/analytics/anúncios).
  4. Finalidades do tratamento.
  5. Compartilhamento com terceiros (ex.: Google, plataformas de anúncios).
  6. Direitos do titular (LGPD — acesso, correção, exclusão, revogação).
  7. Segurança dos dados.
  8. Como gerenciar cookies no navegador.
  9. Alterações nesta política.
  10. Contato (`comercial@cafecanastra.com`).
- `metadata` (title/description) exportado para SEO.

### 3. Integração no `app/layout.tsx`

- Importar `CookieConsent` e renderizá-lo dentro do `<body>`, após `{children}`,
  para que apareça em todas as páginas automaticamente.

### 4. Link nos rodapés

- Adicionar link "Política de Privacidade" → `/politica-de-privacidade` no rodapé
  das páginas: `cafeatacado`, `terceirizacaocafe`, `graocafeteria`.
- Posicionar próximo à linha de copyright, mantendo o estilo `text-gray-500`.

## Fluxo de dados

1. Usuário acessa qualquer página → `layout.tsx` renderiza `<CookieConsent />`.
2. `useEffect` lê `localStorage["cookie-consent"]`.
   - Ausente → mostra banner.
   - Presente → mantém oculto.
3. Clique em "Aceitar todos"/"Rejeitar" → grava valor e oculta banner.
4. "Saber mais" ou link do rodapé → navega para `/politica-de-privacidade`.

## Tratamento de erros / edge cases

- `localStorage` indisponível (SSR ou modo privado): envolver leitura/escrita em
  `try/catch`; em falha de leitura, exibir o banner (fail-open informativo).
- Hidratação: componente inicia oculto e só exibe após efeito no cliente,
  evitando mismatch SSR/CSR.

## Testes / verificação

- Sem framework de testes no projeto → verificação manual:
  - `next build` passa sem erros de tipo/hidratação.
  - Banner aparece na primeira visita; some após escolha; permanece oculto ao
    recarregar.
  - "Saber mais" e links de rodapé abrem `/politica-de-privacidade`.
  - Página de política renderiza com layout consistente e responsivo.

## Fora de escopo (YAGNI)

- Bloqueio real de GTM / gerenciamento granular de categorias de cookies.
- Painel de preferências de cookies.
- Internacionalização (site é pt-BR).
