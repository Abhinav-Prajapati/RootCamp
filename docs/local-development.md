# Running RootCamp locally

| Piece | Prod | Local |
|---|---|---|
| Web (`apps/web`, Vite) | Cloudflare Pages | http://localhost:5173 |
| API (`apps/api`, Hono on Workers) | `api.rootcamp.xyz` | http://localhost:8787 (`wrangler dev --env local`) |
| Database | Neon Postgres (HTTP driver) | Postgres in Docker + `local-neon-http-proxy` on :4444 |
| Object storage | Supabase Storage (S3 API) | SeaweedFS in Docker on :8333 |
| Linux image (v86 snapshot) | Supabase bucket `linux-state` | SeaweedFS bucket `linux-state` |

## 1. Prerequisites

- Node 24 and npm 11 (`packageManager` is `npm@11.13.0`)
- Docker with Compose

## 2. Get the files that aren't in git

**Linux snapshot.** Download it into the SeaweedFS seed folder:

```sh
curl -L -o docker/seaweedfs/seed/linux-state/emulator-state-1781173641565.bin.zst \
  https://ybnullnqfaeathomapln.supabase.co/storage/v1/object/public/linux-state/emulator-state-1781173641565.bin.zst
```

**SeaBIOS.** `apps/web/public/worker.js` loads `vendor/seabios.bin`, and git ignores that file. Copy it to `apps/web/public/vendor/seabios.bin`. You can take it from the v86 repo (`bios/seabios.bin`) at the version that matches `libv86.js`, or from your deployed site at `https://rootcamp.xyz/vendor/seabios.bin`.

## 3. Start the infrastructure

```sh
docker compose up -d
docker compose logs seaweedfs-init   # should list avatars + linux-state and your .zst file
```

## 4. Configure env files

```sh
cp apps/api/example.env apps/api/.dev.vars
cp apps/web/example.env apps/web/.env.local
```

Open `apps/api/.dev.vars` and set `BETTER_AUTH_SECRET` (run `openssl rand -base64 32`). Every other value already points at Docker. Each variable is explained in a comment in the example files.

## 5. Install and migrate

```sh
npm install
npm run db:migrate -w apps/api     # applies apps/api/drizzle/*.sql to local Postgres
```

## 6. Run

```sh
npm run dev       # turbo: starts web (5173) and api (8787)
```

Open http://localhost:5173. This exact origin matters, because the API only allows CORS from `BETTER_AUTH_TRUSTED_ORIGINS`. The web app is pinned to 5173 with `strictPort`, and the case-study docs site runs on http://localhost:5180.

### Signing in locally

Email/password sign-up requires email verification. When `RESEND_API_KEY` is empty, the API doesn't send email. It prints the message to the `npm run dev` console instead:

```
[dev email] to=you@example.com subject="Verify your RootCamp email address"
  http://localhost:5173/verify-email?token=...
```

Open that link to verify. Password-reset emails work the same way.

To make that user an admin (the role that can open the course editor):

```sh
docker compose exec postgres psql -U postgres -d main \
  -c "UPDATE \"user\" SET role = 'admin' WHERE email = 'you@example.com';"
```

For Google or GitHub sign-in, create dev OAuth apps. The callback URLs are listed in `apps/api/example.env`.

## Useful commands

| What | Command |
|---|---|
| Re-upload seed files after adding or replacing one | `docker compose run --rm seaweedfs-init` |
| Browse stored files | http://localhost:8888 (SeaweedFS filer, under `/buckets`) |
| DB GUI | `npm run db:studio -w apps/api` |
| New migration after editing `packages/db/src/*` | `npm run db:generate -w apps/api` |
| Wipe all local data | `docker compose down -v` |

## How the local wiring works

- **Database.** `packages/db` uses `@neondatabase/serverless`, which speaks HTTP and can't connect to a plain Postgres directly. When the `DATABASE_URL` host is `db.localtest.me` (a public DNS name that resolves to `127.0.0.1`), the driver sends queries to `http://db.localtest.me:4444/sql`. That address is the `neon-proxy` container, and it forwards them to Postgres. Other hosts (production Neon) keep the default endpoint.
- **Storage.** Presigned uploads go straight from the browser to SeaweedFS. Public URLs come out as `<SUPABASE_S3_ENDPOINT>/<bucket>/<key>`. If the endpoint ends in `/s3` (Supabase), the Supabase `/object/public/` format is used. Anonymous read access is granted to `avatars` and `linux-state` in `docker/seaweedfs/s3.json`.
- **Linux image.** The web app fetches `VITE_EMULATOR_STATE_URL` and caches it in the browser Cache API (`emulator-state-cache`). If you swap the file but keep the same URL, clear site data or the browser will keep using the old copy.
