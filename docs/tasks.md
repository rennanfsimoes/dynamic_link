# Tasks — reunião de 30 de novembro de 2026

Backlog gerado a partir da reunião de 30 de nov. de 2026 (21:24 BRT) e do código atual do repositório.

Fora do MVP, de propósito:

- Troca de planos
- Filas e escala para alto tráfego
- Limite de 20 subdomínios do Firebase App Hosting

## Já existe e não vira tarefa nova

- Papéis `user`, `system-admin` e admin do Hasura. O script `scripts/setUserHasuraRole.ts` grava as custom claims. O header em `apps/dashboard/src/app/header.tsx` já esconde Apps, Dynamic Links e Billing de quem é `system-admin`.
- `stripeWebhook` valida a assinatura, grava o evento e responde na hora. O processamento pesado ainda sai da event trigger `process_webhook_event` do Hasura para `processWebhookEvent`.
- `generateSessionUrl` abre o Checkout com `planId`. `createDynamicLink` já barra quem não tem assinatura e quem estourou `max_dynamic_links_per_month`.
- O clique público tem duas implementações paralelas: o Express em `src/routes.ts` (HTML de iOS/Android e tabela `opened_link`) e as functions `recordLinkEvent` / `retrieveLinkPayload` (JSON e tabela `link_event`).

## Onda 0 — desbloqueia o resto

### T1. Subir o plano Firebase para Blaze e ligar o faturamento no GCP

- **Responsável:** Rômulo, com o grupo na conta certa
- **Depende de:** —
- O App Hosting e as Cloud Functions v2 (Cloud Run, Artifact Registry, Secret Manager) exigem Blaze. Cadastrar um cartão, ficar na faixa gratuita (10 GB de saída e o crédito de US$ 300 / 90 dias) e confirmar que Rennan é admin no e-mail vinculado ao projeto.
- **Pronto quando:** Functions v2 e App Hosting sobem sem erro de plano Spark.

### T2. Entregar o `key.json` fora do repositório

- **Responsável:** Rômulo
- **Depende de:** —
- Enviar a service account por um canal privado para o Rennan rodar `setUserHasuraRole`. O arquivo e o script continuam fora de commit e de qualquer doc pública.
- **Pronto quando:** o Rennan consegue promover um usuário a `system-admin` localmente.

### T3. Checklist da CLI

- **Responsável:** Rennan
- **Depende de:** —
- Um doc curto de setup: Firebase CLI, Hasura CLI, Docker Compose, variáveis (`HASURA_GRAPHQL_ENDPOINT`, `HASURA_GRAPHQL_ADMIN_SECRET`, secrets do Stripe) e a ordem para subir banco, metadata e functions. O `HASURA_DOCKER_SETUP.md` cobre só o Hasura.
- **Pronto quando:** alguém novo sobe o ambiente só com esse checklist.

## Onda 1 — modelo e Hasura

### T4. Commitar as tabelas que o código já usa e o banco versionado não tem

- **Responsável:** Rômulo
- **Depende de:** —
- `user_plan_stripe_session` é usada em `apps/functions/src/user_plan_stripe_session` e no dashboard, e não aparece nas migrations nem em `tables.yaml`. `opened_link` existe só em `src/models` e `src/repos`. `link_event` é o que a migration `1763771452917_init` criou.
- Decisão desta tarefa: uma tabela de abertura. O fluxo da reunião (último clique por IP + user agent, janela de 1 hora, devolver slug e metadados) cabe em `link_event`. Aí o Express e as functions passam a gravar nela, e `opened_link` sai. Se a sessão do Stripe for outra tabela, ela entra na migration com permissão só de sistema.
- **Pronto quando:** `hasura migrate` e `hasura metadata apply` recriam o schema que as functions consultam.

### T5. Revisar permissões no Hasura e no Neon

- **Responsável:** grupo
- **Depende de:** T4
- `webhook_event` hoje deixa a role `user` ler eventos não processados cujo payload contém o próprio `user_id`. Ajustar para o usuário ver só assinatura, faturas e os próprios links. Triggers e a role admin do Hasura ficam fora do JWT do dashboard.
- **Pronto quando:** um `user` não lê webhook, sessão Stripe nem link de outro usuário.

### T6. Uma única forma de montar a URL do GraphQL

- **Responsável:** grupo
- **Depende de:** —
- `GraphQLRepository` faz POST em `v1/graphql` em cima de `HASURA_GRAPHQL_ENDPOINT`. O `docker-compose.yml` e o `apps/hasura/.env-example` já incluem `/v1/graphql` nesse valor, então a chamada vira `/v1/graphql/v1/graphql`. O `.env` das functions usa só o host. O dashboard monta `${HASURA_DOMAIN}/v1/graphql`.
- Padronizar: a env guarda o host, o código acrescenta `/v1/graphql` nos dois clientes.
- **Pronto quando:** functions, dashboard e Compose batem no mesmo path sem duplicar.

## Onda 2 — Stripe no MVP de plano único

### T7. Um plano fixo, sem resíduo do projeto de locais

- **Responsável:** grupo
- **Depende de:** —
- A tabela `plan` já tem preço em centavos, `currency`, `stripe_price_id` e `max_dynamic_links_per_month`. `apps/functions/src/plan/model.ts` e `plan/repository.ts` ainda pedem `price_brl`, `max_places` e `max_events`. `apps/dashboard/src/app/plan-card.tsx` mostra "estabelecimentos" e "eventos".
- Seed de um único plano público em BRL. Checkout usa esse plano. A UI de escolha e o botão "Renew Plan" em `plan-details-component.tsx` saem. O `TODO` de trocar assinatura em `generateSessionUrl` fica para depois: quem já tem assinatura ativa não abre outro Checkout.
- **Pronto quando:** o cliente só consegue pagar o plano único e a tela não oferece troca.

### T8. Garantir o customer do Stripe antes de tratar falha de pagamento

- **Responsável:** Rômulo no fluxo, grupo no código
- **Depende de:** T4, T7
- `invoice.payment_failed` em `webhook_event/processor.ts` procura o customer e grava erro de pagamento. O Checkout em `stripe.ts` manda `customer_email` e metadata, e não cria nem reutiliza `stripe_customer` antes disso.
- No `checkout.session.completed`, criar ou vincular o customer e a subscription. Falha de fatura só roda em cima desse registro.
- **Pronto quando:** uma fatura recusada grava o erro no usuário que já tem customer, e um evento sem customer não quebra o processamento.

### T9. Faturas e atualização de cartão

- **Responsável:** grupo
- **Depende de:** T7, T8
- Billing hoje só mostra o plano em `billing-page.tsx`. Para o MVP, abrir o Customer Portal do Stripe (ou listar invoices) com duas ações: ver faturas e atualizar o cartão. Sem mudança de price.
- **Pronto quando:** um assinante abre o billing, vê as faturas e troca o cartão sem passar de novo pelo Checkout.

### T10. Trocar a event trigger do Hasura por Pub/Sub

- **Responsável:** Rômulo na infra, grupo no código
- **Depende de:** T1; webhook atual estável
- O webhook continua rápido: valida, grava `webhook_event`, responde 200. Em seguida publica no Pub/Sub (faixa gratuita de 10 GB/mês). Um subscriber chama a lógica que hoje está em `processWebhookEvent`. Remover a trigger `process_webhook_event` de `tables.yaml` para o Neon não ficar acordado a cada insert.
- **Pronto quando:** um evento de teste do Stripe é processado pelo subscriber, a trigger do Hasura não existe mais, e o webhook responde antes do processamento pesado.

## Onda 3 — link público, lojas e QR

### T11. Confirmar onde o SSR mora

- **Responsável:** grupo
- **Depende de:** T1
- O dashboard no Firebase Hosting é SPA (`rewrites` para `index.html` em `firebase.json`) e não precisa de SSR. SSR é a página pública do link, sem login, lendo IP e user agent no servidor. Hoje isso está no Express de `src/routes.ts`; as functions devolvem JSON.
- Subir esse portal no App Hosting e aposentar o caminho que não for o de produção.
- **Pronto quando:** `GET /links/open/:slug` responde HTML no servidor, sem token, e o Hosting do dashboard continua estático.

### T12. Gravar o clique e escolher o template

- **Responsável:** grupo
- **Depende de:** T4, T11
- No open: resolver o slug, gravar IP, user agent e plataforma, depois responder. iOS e Android usam os templates em `src/repos/baseIosTemplate.html` e `baseAndroidTemplate.html`. Desktop cai no `web_link`. Sem IP ou user agent, a resposta é 400. Slug inexistente, 404.
- **Pronto quando:** um clique de celular fica no banco antes do redirect, com o user agent de quem clicou.

### T13. Android: abrir o app ou ir para a Play Store

- **Responsável:** grupo
- **Depende de:** T12
- O template atual dá refresh no deep link e, após 2s, manda para a store. Manter essa ordem: tenta o app instalado; se não abrir, Play Store.
- **Pronto quando:** com o app instalado o deep link abre; sem o app, a Play Store abre.

### T14. iOS: fluxo de cópia

- **Responsável:** grupo
- **Depende de:** T12
- O template de iOS é uma cópia do de Android. A página iOS copia o identificador do clique (slug ou token da abertura) para o clipboard e explica que, depois de instalar, o app recupera o link. A ida à App Store continua disponível.
- **Pronto quando:** no iPhone a página copia o token e oferece a App Store, em vez de só repetir o redirect do Android.

### T15. Recuperar o último link depois da instalação

- **Responsável:** grupo
- **Depende de:** T4, T12
- O app chama um endpoint sem slug, com o IP e o user agent do aparelho, e recebe o último clique dentro de uma janela (hoje 1 hora em `recoverLinkInfo`). A resposta traz slug e metadados. Navegador de desktop, ou celular sem clique prévio, responde que não há link para aquele par IP + user agent.
- `retrieveLinkPayload` hoje exige slug na query. O contrato da reunião é o inverso: o app não conhece o slug, descobre pelo clique.
- **Pronto quando:** instalar o app depois do clique devolve o link certo, e um acesso direto sem clique devolve vazio.

### T16. QR code na criação do link

- **Responsável:** grupo
- **Depende de:** T11
- Na lista e na tela de criação (`apps/dashboard/src/app/dynamic-links/create.tsx`) mostrar o QR da URL `https://{domínio}/{slug}`. A câmera abre essa URL, que cai no fluxo da T12.
- **Pronto quando:** o QR impresso abre o mesmo HTML que o link copiado.

## Onda 4 — domínio do cliente

### T17. Domínio de terceiro no link

- **Responsável:** Rômulo
- **Depende de:** T1, T11
- `app_platform.dynamic_link_domain` já existe na migration. Falta o fluxo: o cliente aponta o DNS, o App Hosting emite o certificado HTTPS, e o slug desse app é servido nesse host. O QR e o link copiado usam esse domínio.
- **Pronto quando:** um domínio de teste, com DNS e HTTPS, abre o slug do app dono daquele domínio.

## Onda 5 — revisão

### T18. Auditoria do código copiado

- **Responsável:** grupo, com o Rennan revisando o diff depois do commit da T4
- **Depende de:** T4
- Varredura do que veio do outro produto e não é dynamic link: `max_places`, `max_events`, modelos `place`, `place_event`, `comment`, `review`, Cloudinary e Google Maps no dashboard, se não entram no MVP. Separar o que fica do que sai, sem misturar com a troca de Pub/Sub.
- **Pronto quando:** a lista de arquivos mortos está fechada e o plano, o billing e o link público não referenciam mais locais nem eventos.

### T19. Rennan revisa o repositório depois das pendências commitadas

- **Responsável:** Rennan
- **Depende de:** T4
- Ler o schema novo, o header, as actions (`afterSignupDashboard` sem argumentos, `generateSessionUrl` com `planId`) e o webhook.
- **Pronto quando:** os achados viram ajuste nas tarefas acima ou ficam registrados como feitos.

## Ordem prática

1. T1 e T2 em paralelo. T3 pode sair junto.
2. T4 trava T5, T8 e T12.
3. T6 é independente.
4. T7 antes de T8 e T9.
5. T10 depois que o webhook atual estiver estável em Blaze.
6. T11 antes de T12–T16.
7. T17 por último entre as de produto.
8. T18 e T19 fecham a leva.
