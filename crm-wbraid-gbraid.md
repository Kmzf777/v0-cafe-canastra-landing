# Adendo — dois novos campos de atribuição: `wbraid` e `gbraid`

> **Para quem é este doc:** a IA/dev que trabalha **no repositório do CRM** (o serviço que expõe `https://crm.canastrainteligencia.com/webhook/landing-page` e persiste leads no Supabase). **Não é código da Landing Page.**
>
> **Complementa** `crm-utm-attribution.md` (já aplicado). Não substitui nada: o contrato anterior continua idêntico, só **ganha dois campos**.
>
> **Estado da LP:** já implementado. A partir de agora a LP envia `wbraid` e `gbraid` em **todo** lead, junto com os campos que já enviava.

---

## 1. Por que isso importa (o furo que estava aberto)

O Google Ads **não manda `gclid` em tráfego iOS**. Por restrição de privacidade do iOS, ele substitui o `gclid` por um destes:

| Parâmetro | Quando o Google usa |
|---|---|
| `gclid` | Android, desktop, web em geral |
| `wbraid` | **iOS**, jornada web-to-web |
| `gbraid` | **iOS**, jornada que passa por app / YouTube |

São **mutuamente exclusivos**: chega um dos três, nunca dois. Antes deste adendo a LP só lia `gclid`, então **todo clique pago vindo de iPhone chegava ao CRM sem nenhum identificador de clique do Google** — o lead entrava como se fosse orgânico, e a conversão nunca podia ser atribuída à campanha no Google Ads.

---

## 2. Contrato — o que muda no payload

Dois campos novos, mesmas regras de sempre (**sempre presentes**; ausente vem como string vazia `""`, nunca `null`, nunca omitido):

| Campo | Tipo | Exemplo |
|---|---|---|
| `wbraid` | string | `"Cj0KCQiA_ios_ABC123"` |
| `gbraid` | string | `"Cj0KCQiA_ios_XYZ789"` |

Nenhum campo existente muda de nome, tipo ou semântica.

---

## 3. Migration Supabase

```sql
ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS wbraid text,
  ADD COLUMN IF NOT EXISTS gbraid text;
```

---

## 4. Classificação pago × orgânico

`wbraid` e `gbraid` são **click-ids pagos**, exatamente como `gclid`. A presença de qualquer um deles já classifica o lead como `paid`.

Onde hoje existe a lista de click-ids que decide `traffic_type`, some os dois:

```
gclid, wbraid, gbraid, fbclid, ctwa_clid, msclkid, ttclid
```

A LP já manda `traffic_type` calculado com essa regra nova — mas se o CRM recalcula do lado dele, precisa incluir os dois, senão lead de iPhone continua caindo como `organic`.

---

## 5. Exportação para o Google Ads (atenção — não é a mesma coluna)

No upload de conversões offline (Google Sheets → Google Ads Data Manager, ou API), `wbraid` e `gbraid` **não vão na coluna do `gclid`**. São colunas separadas, e cada linha usa exatamente uma das três:

| Coluna na planilha | Preencher com |
|---|---|
| `Google Click ID` | `gclid` (quando houver) |
| `WBRAID` | `wbraid` (quando houver) |
| `GBRAID` | `gbraid` (quando houver) |

Jogar um `wbraid` na coluna de `gclid` faz o Google **rejeitar a linha**. Se a planilha de export já existe, ela precisa das duas colunas novas.

---

## 6. PROMPT para colar no repositório do CRM

````text
CONTEXTO
Você trabalha no repositório do CRM que expõe o webhook
https://crm.canastrainteligencia.com/webhook/landing-page e persiste leads no Supabase
(tabela `leads`). A atribuição (UTMs + click-ids) já foi implementada e está funcionando.

As Landing Pages passaram a enviar DOIS CAMPOS NOVOS em todo lead: `wbraid` e `gbraid`.
São os identificadores de clique que o Google Ads usa NO LUGAR do `gclid` em tráfego iOS
(wbraid = web-to-web; gbraid = app/YouTube). São mutuamente exclusivos com o gclid: chega
um dos três, nunca dois. Sem eles, todo clique pago vindo de iPhone fica sem atribuição.

Regras do contrato que continuam valendo: todo campo sempre presente; ausente vem como
string vazia "" (nunca null, nunca omitido); trate tudo como string e converta "" para
NULL antes de gravar.

TAREFA
1) Migration (aditiva, não recrie nada que já exista):
     ALTER TABLE leads
       ADD COLUMN IF NOT EXISTS wbraid text,
       ADD COLUMN IF NOT EXISTS gbraid text;

2) No handler do webhook, mapeie e persista `wbraid` e `gbraid` exatamente como os outros
   click-ids já são tratados hoje. Mesma regra de enriquecimento: no update, NÃO sobrescreva
   um campo já preenchido com string vazia (o 2º disparo do chat não pode apagar o que o 1º
   gravou).

3) Se o CRM recalcula `traffic_type` do seu lado, inclua os dois na lista de click-ids que
   classificam como "paid":
     gclid, wbraid, gbraid, fbclid, ctwa_clid, msclkid, ttclid

4) Na exportação de conversões offline para o Google Ads, `wbraid` e `gbraid` são COLUNAS
   SEPARADAS da coluna do `gclid` (colunas "WBRAID" e "GBRAID"). Cada linha usa exatamente
   uma das três. Colocar um wbraid na coluna de Google Click ID faz o Google rejeitar a linha.
   Adicione as duas colunas na planilha/payload de export.

NÃO FAÇA
- Não mude nome, tipo ou semântica de nenhum campo existente.
- Não altere o fluxo de upsert por telefone.
- Não adicione dependências novas.

ENTREGÁVEL
- Migration aplicada (2 colunas).
- Um lead de teste com wbraid preenchido e gclid vazio persistido corretamente e
  classificado como traffic_type = "paid".
````
