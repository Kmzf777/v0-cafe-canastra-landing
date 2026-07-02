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
