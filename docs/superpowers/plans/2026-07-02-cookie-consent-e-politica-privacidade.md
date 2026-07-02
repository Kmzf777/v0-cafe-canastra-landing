# Banner de Cookies + Política de Privacidade — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **REGRA DE FRONTEND:** Qualquer agente que criar/editar UI DEVE usar as skills `frontend-design` e componentes `shadcn/ui` (já presentes em `components/ui`). Reutilize `Button` de `@/components/ui/button` e siga o padrão visual do site (Tailwind, `orange-500`, `bg-gray-900`).

**Goal:** Adicionar um banner informativo de consentimento de cookies em todas as páginas e uma página de Política de Privacidade (LGPD) para o site Café Canastra.

**Architecture:** Um client component `CookieConsent` renderizado no `app/layout.tsx` (aparece em todo o site), controlado por `localStorage`. Uma nova rota estática `/politica-de-privacidade`. Links no rodapé das 3 páginas principais.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, shadcn/ui (Radix), lucide-react.

**Verificação:** Projeto não tem framework de testes. Cada tarefa é verificada por `npm run build` (type-check + build) e checagem manual no navegador (`npm run dev`).

---

### Task 1: Componente do banner de cookies

**Files:**
- Create: `components/cookie-consent.tsx`

- [ ] **Step 1: Criar o componente**

Reutilize o `Button` do shadcn (`@/components/ui/button`) e o ícone `Cookie` do lucide-react. Card escuro arredondado, fixo no canto inferior esquerdo.

```tsx
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Cookie } from "lucide-react"
import { Button } from "@/components/ui/button"

const STORAGE_KEY = "cookie-consent"

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) setVisible(true)
    } catch {
      // localStorage indisponível (modo privado): fail-open informativo
      setVisible(true)
    }
  }, [])

  const decide = (value: "accepted" | "rejected") => {
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // ignora falha de escrita
    }
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed bottom-4 left-4 right-4 z-[100] max-w-md rounded-2xl bg-gray-900 p-6 text-white shadow-2xl sm:right-auto"
    >
      <div className="mb-4 flex items-start gap-3">
        <Cookie className="mt-0.5 h-6 w-6 flex-shrink-0 text-orange-400" />
        <p className="text-sm leading-relaxed text-gray-200">
          Valorizamos sua privacidade. Utilizamos cookies para aprimorar sua
          experiência de navegação, exibir anúncios ou conteúdo personalizado e
          analisar nosso tráfego. Ao clicar em &ldquo;Aceitar todos&rdquo;, você
          concorda com nosso uso de cookies.{" "}
          <Link
            href="/politica-de-privacidade"
            className="underline underline-offset-2 hover:text-white"
          >
            Saber mais
          </Link>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button
          onClick={() => decide("accepted")}
          className="flex-1 bg-orange-500 text-white hover:bg-orange-600"
        >
          Aceitar todos
        </Button>
        <Button
          onClick={() => decide("rejected")}
          variant="ghost"
          className="text-gray-300 hover:bg-gray-800 hover:text-white"
        >
          Rejeitar
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verificar type-check/build**

Run: `npm run build`
Expected: build conclui sem erros de TypeScript.

- [ ] **Step 3: Commit**

```bash
git add components/cookie-consent.tsx
git commit -m "feat: adiciona componente CookieConsent (banner informativo)"
```

---

### Task 2: Renderizar o banner no layout global

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Importar o componente**

Adicionar após a linha `import "./globals.css"` (linha 4):

```tsx
import CookieConsent from "@/components/cookie-consent"
```

- [ ] **Step 2: Renderizar após `{children}`**

No `<body>`, trocar:

```tsx
        {children}
      </body>
```

por:

```tsx
        {children}
        <CookieConsent />
      </body>
```

- [ ] **Step 3: Verificar build e comportamento**

Run: `npm run build`
Expected: sucesso.

Manual (`npm run dev`): abrir `/terceirizacaocafe` numa aba anônima → banner aparece no canto inferior esquerdo. Clicar "Aceitar todos" → banner some. Recarregar → não reaparece. Limpar localStorage → reaparece.

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx
git commit -m "feat: exibe banner de cookies em todas as paginas via layout"
```

---

### Task 3: Página de Política de Privacidade

**Files:**
- Create: `app/politica-de-privacidade/page.tsx`

- [ ] **Step 1: Criar a página**

Server component estático. Cabeçalho com logo + link de volta, corpo `max-w-3xl` com as seções LGPD, e rodapé escuro no mesmo padrão das outras páginas. Data de atualização fixa (não usar `new Date()` no corpo do texto legal, apenas no copyright com `suppressHydrationWarning`).

```tsx
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Mail } from "lucide-react"

export const metadata: Metadata = {
  title: "Política de Privacidade | Café Canastra",
  description:
    "Saiba como o Café Canastra (Boaventura Cafés Especiais Ltda) coleta, usa e protege seus dados pessoais, em conformidade com a LGPD.",
}

export default function PoliticaPrivacidadePage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link href="/terceirizacaocafe" className="flex items-center">
            <Image
              src="/images/logo-canastra.png"
              alt="Café Canastra"
              width={120}
              height={72}
            />
          </Link>
          <Link
            href="/terceirizacaocafe"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </div>
      </header>

      {/* Conteúdo */}
      <main className="container mx-auto px-4 py-12">
        <article className="mx-auto max-w-3xl">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Política de Privacidade
          </h1>
          <p className="mb-8 text-sm text-gray-500">
            Última atualização: 02 de julho de 2026
          </p>

          <div className="space-y-8 text-gray-700 leading-relaxed">
            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                1. Quem somos
              </h2>
              <p>
                Esta Política de Privacidade descreve como a{" "}
                <strong>Boaventura Cafés Especiais Ltda</strong>, inscrita no
                CNPJ sob nº 24.252.228/0001-37, responsável pela marca{" "}
                <strong>Café Canastra</strong> (&ldquo;nós&rdquo;), coleta, usa,
                armazena e protege os dados pessoais dos usuários
                (&ldquo;você&rdquo;) que acessam nossos sites e canais de
                atendimento. Estamos comprometidos com a proteção da sua
                privacidade e com o cumprimento da Lei Geral de Proteção de
                Dados (Lei nº 13.709/2018 &ndash; LGPD).
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                2. Dados que coletamos
              </h2>
              <p className="mb-3">
                Coletamos os seguintes tipos de dados:
              </p>
              <ul className="list-disc space-y-2 pl-6">
                <li>
                  <strong>Dados de navegação:</strong> informações coletadas
                  automaticamente por meio de cookies e tecnologias
                  semelhantes, como endereço IP, tipo de navegador, páginas
                  visitadas, tempo de permanência e origem do acesso.
                </li>
                <li>
                  <strong>Dados de contato:</strong> informações que você nos
                  fornece voluntariamente ao preencher formulários ou nos
                  contatar por WhatsApp, e-mail ou telefone, como nome, e-mail,
                  telefone e mensagem.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                3. Cookies e tecnologias de rastreamento
              </h2>
              <p>
                Utilizamos cookies e ferramentas como o Google Tag Manager e o
                Google Analytics para entender como você utiliza nosso site,
                medir a eficácia de campanhas e exibir anúncios ou conteúdo
                personalizado. Cookies são pequenos arquivos armazenados no seu
                dispositivo. Você pode gerenciar ou desativar cookies a qualquer
                momento nas configurações do seu navegador (veja a seção 8).
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                4. Finalidades do tratamento
              </h2>
              <p className="mb-3">Tratamos seus dados para:</p>
              <ul className="list-disc space-y-2 pl-6">
                <li>Responder às suas solicitações e prestar atendimento;</li>
                <li>Melhorar a experiência de navegação no site;</li>
                <li>Analisar o desempenho e o tráfego das nossas páginas;</li>
                <li>
                  Realizar ações de marketing e exibir anúncios relevantes;
                </li>
                <li>Cumprir obrigações legais e regulatórias.</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                5. Compartilhamento de dados
              </h2>
              <p>
                Não vendemos seus dados pessoais. Podemos compartilhá-los com
                prestadores de serviços que nos apoiam na operação do site e nas
                ações de marketing, como Google e plataformas de anúncios,
                sempre observando as finalidades descritas nesta política e a
                legislação aplicável.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                6. Seus direitos como titular
              </h2>
              <p className="mb-3">
                Nos termos da LGPD, você pode, a qualquer momento:
              </p>
              <ul className="list-disc space-y-2 pl-6">
                <li>Confirmar a existência de tratamento dos seus dados;</li>
                <li>Acessar, corrigir ou atualizar seus dados;</li>
                <li>
                  Solicitar a anonimização, bloqueio ou eliminação de dados
                  desnecessários;
                </li>
                <li>Revogar o consentimento;</li>
                <li>Solicitar a portabilidade dos dados.</li>
              </ul>
              <p className="mt-3">
                Para exercer esses direitos, entre em contato conosco pelo
                e-mail informado na seção 10.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                7. Segurança dos dados
              </h2>
              <p>
                Adotamos medidas técnicas e organizacionais razoáveis para
                proteger seus dados pessoais contra acessos não autorizados,
                perda, alteração ou divulgação indevida. Nenhum sistema, porém,
                é totalmente imune a riscos.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                8. Como gerenciar cookies
              </h2>
              <p>
                Você pode configurar seu navegador para bloquear ou alertar
                sobre cookies. A desativação de determinados cookies pode
                afetar o funcionamento e a experiência de navegação no site. As
                instruções variam conforme o navegador (Chrome, Firefox, Safari,
                Edge, entre outros).
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                9. Alterações nesta política
              </h2>
              <p>
                Esta Política de Privacidade pode ser atualizada periodicamente.
                Recomendamos que você a consulte com regularidade. A data da
                última atualização está indicada no início deste documento.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-semibold text-gray-900">
                10. Contato
              </h2>
              <p className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-orange-500" />
                Dúvidas sobre esta política ou sobre seus dados?{" "}
                <a
                  href="mailto:comercial@cafecanastra.com"
                  className="font-medium text-orange-600 hover:underline"
                >
                  comercial@cafecanastra.com
                </a>
              </p>
            </section>
          </div>
        </article>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 py-12 text-white">
        <div className="container mx-auto px-4">
          <div className="mb-8 flex flex-col items-center">
            <Image
              src="/images/logo-canastra.png"
              alt="Café Canastra"
              width={150}
              height={90}
              className="mx-auto mb-6 filter invert"
            />
            <p className="mb-2 text-lg text-gray-400">Café Canastra</p>
            <p className="text-sm text-gray-500">
              Cafés Especiais da Serra da Canastra
            </p>
          </div>
          <div className="mx-auto max-w-4xl text-center text-sm text-gray-400">
            <p>Boaventura Cafés Especiais Ltda - CNPJ 24.252.228/0001-37</p>
          </div>
          <div className="mt-8 border-t border-gray-800 pt-6 text-center">
            <p className="text-sm text-gray-500" suppressHydrationWarning>
              © {new Date().getFullYear()} Café Canastra. Todos os direitos
              reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
```

- [ ] **Step 2: Verificar build**

Run: `npm run build`
Expected: sucesso; rota `/politica-de-privacidade` listada na saída do build.

Manual: `npm run dev` → abrir `/politica-de-privacidade` → layout consistente, responsivo, link "Voltar" funciona.

- [ ] **Step 3: Commit**

```bash
git add app/politica-de-privacidade/page.tsx
git commit -m "feat: adiciona pagina de politica de privacidade (LGPD)"
```

---

### Task 4: Link "Política de Privacidade" nos rodapés

**Files:**
- Modify: `app/cafeatacado/page.tsx` (bloco de copyright ~linha 477-480)
- Modify: `app/terceirizacaocafe/page.tsx` (bloco de copyright ~linha 528-531)
- Modify: `app/graocafeteria/page.tsx` (bloco de copyright ~linha 907-910)

- [ ] **Step 1: Adicionar `import Link`**

Em cada um dos três arquivos, confirmar que `import Link from "next/link"` existe no topo. Se não existir, adicioná-lo junto aos demais imports.

- [ ] **Step 2: Editar rodapé de `app/cafeatacado/page.tsx`**

Trocar:

```tsx
          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-gray-500 text-sm">
              <span suppressHydrationWarning>© {new Date().getFullYear()} Café Canastra. Todos os direitos reservados.</span>
            </p>
          </div>
```

por:

```tsx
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
```

- [ ] **Step 3: Editar rodapé de `app/terceirizacaocafe/page.tsx`**

Trocar:

```tsx
          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-gray-500 text-sm">
              <span suppressHydrationWarning>© {new Date().getFullYear()} Café Canastra. Todos os direitos reservados.</span>
            </p>
          </div>
```

por:

```tsx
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
```

- [ ] **Step 4: Editar rodapé de `app/graocafeteria/page.tsx`**

Trocar:

```tsx
          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-gray-500 text-sm" suppressHydrationWarning>
              © {new Date().getFullYear()} Café Canastra. Todos os direitos reservados.
            </p>
          </div>
```

por:

```tsx
          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-gray-500 text-sm" suppressHydrationWarning>
              © {new Date().getFullYear()} Café Canastra. Todos os direitos reservados.
            </p>
            <p className="mt-2 text-gray-500 text-sm">
              <Link href="/politica-de-privacidade" className="hover:text-orange-400 underline underline-offset-2">
                Política de Privacidade
              </Link>
            </p>
          </div>
```

- [ ] **Step 5: Verificar build**

Run: `npm run build`
Expected: sucesso.

Manual: em cada página, o rodapé mostra o link "Política de Privacidade" que navega para a página correta.

- [ ] **Step 6: Commit**

```bash
git add app/cafeatacado/page.tsx app/terceirizacaocafe/page.tsx app/graocafeteria/page.tsx
git commit -m "feat: adiciona link para politica de privacidade nos rodapes"
```

---

## Verificação final

- [ ] `npm run build` passa sem erros.
- [ ] Banner aparece em todas as páginas na primeira visita; some após "Aceitar todos"/"Rejeitar"; permanece oculto ao recarregar.
- [ ] "Saber mais" e links de rodapé abrem `/politica-de-privacidade`.
- [ ] Página de política renderiza consistente e responsiva.
