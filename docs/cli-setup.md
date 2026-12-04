# Checklist da CLI

Ordem para subir o ambiente local. O `HASURA_DOCKER_SETUP.md` cobre só o Hasura; este checklist junta CLI, banco, metadata e functions.

## Antes do código

1. Plano Firebase **Blaze** no projeto certo, com cartão e Rennan admin no e-mail do projeto. App Hosting e Cloud Functions v2 não sobem no Spark.
2. `key.json` da service account chega por canal privado. Não commitar. Serve para `scripts/setUserHasuraRole.ts`.

## Ferramentas

- Node 20
- Docker Compose
- Firebase CLI: `npm install -g firebase-tools` e `firebase login`
- Hasura CLI 2.36 (o pacote `hasura-cli` do repositório também serve): `hasura version`

## Variáveis

A env guarda o **host** do Hasura. O código acrescenta `/v1/graphql`.

`apps/hasura/.env` (a CLI lê da pasta `apps/hasura/src` via config):

```bash
cp apps/hasura/.env-example apps/hasura/.env
```

```bash
HASURA_GRAPHQL_ENDPOINT=http://localhost:8080
HASURA_GRAPHQL_ADMIN_SECRET=myadminsecretkey
HASURA_GRAPHQL_DATABASE_URL=postgres://hasura:hasura@localhost:5432/dynamic_link
```

Functions e Compose (host, sem path):

```bash
HASURA_GRAPHQL_ENDPOINT=http://hasura:8080
HASURA_GRAPHQL_ADMIN_SECRET=myadminsecretkey
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
WEBSITE_REDIRECT=http://localhost:4200
```

No dashboard, `HASURA_DOMAIN` é o mesmo host (`http://localhost:8080`). `PUBLIC_LINK_DOMAIN` é o host público do link (`localhost:3000` no dev). O `stripe_price_id` do plano seed é `price_replace_in_stripe`: troque pelo price real no Stripe antes do checkout.

Secrets locais das functions ficam em `apps/functions/.secret.local`, fora do git.

## Subir

```bash
docker compose up -d
cd apps/hasura/src
hasura migrate apply
hasura metadata apply
```

No Nx, `nx apply hasura` faz o mesmo apply se o target existir. Console: http://localhost:8080/console.

Functions (emulator):

```bash
npx nx run functions:serve
```

Portal público do link (App Hosting em produção, Express na porta 3000 no dev):

```bash
npm run dev
```

`GET /links/open/:slug` responde HTML sem token. O dashboard continua estático no Firebase Hosting (`firebase.json`, rewrite para `index.html`).

Webhook Stripe em produção publica no tópico `stripe-webhook-events` e o subscriber `processWebhookEvent` processa. No Compose local, `WEBHOOK_PROCESS_INLINE=true` processa na mesma função, sem Pub/Sub. Crie o tópico uma vez no projeto Blaze:

```bash
gcloud pubsub topics create stripe-webhook-events
```

Promover um usuário:

```bash
GOOGLE_APPLICATION_CREDENTIALS=/caminho/privado/key.json npx tsx scripts/setUserHasuraRole.ts
```
