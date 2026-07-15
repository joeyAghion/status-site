# Status Site

A simple status page, modeled on Statuspage, running as a Cloudflare Worker with data
persisted in Cloudflare D1.

See [`INTENT.md`](./INTENT.md) for the full requirements and functionality spec — keep
it up to date as the source of truth.

## Local development

```sh
npm install
```

Create a local/remote D1 database (only needed once; skip if you're only ever running
`wrangler dev` locally with the placeholder id already in `wrangler.toml`):

```sh
npx wrangler d1 create status_site
```

Copy the printed `database_id` into `wrangler.toml`.

Apply migrations to the local D1 instance (schema + example seed components):

```sh
npm run migrate:local
```

Start the dev server:

```sh
npm run dev
```

Visit `http://localhost:8787/` for the public status page and
`http://localhost:8787/admin` for the management view. The management view has no
authentication here — it will be placed behind Cloudflare Access when deployed (see
`INTENT.md`).

## Typecheck

```sh
npm run typecheck
```

## Deploying

```sh
npm run migrate:remote
npm run deploy
```
