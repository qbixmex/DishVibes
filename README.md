This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
bun dev
```

## Environment

Copy the example environment file and adjust the credentials if needed:

```bash
cp .env.example .env
```

`DB_USER`, `DB_PASSWORD` and `DB_NAME` are read by Docker Compose, while
`DATABASE_URL` is used by Prisma. Both must point to the same database and
credentials.

Then install the dependencies with `bun install`. The `postinstall` hook
generates Prisma Client, so `.env` must exist first.

## Docker

Start PostgreSQL 18.7 in the background and wait until it is healthy:

```bash
docker compose up -d --wait
```

The database data is persisted in `./postgres`.

Stop the container:

```bash
docker compose down
```

Remove the container and delete its data:

```bash
docker compose down
rm -rf postgres
```

## Prisma

Create and apply a migration:

```bash
bun run db:migrate --name init
```

Generate Prisma Client (it also runs automatically after installing
dependencies and after applying migrations):

```bash
bun run db:generate
```

Apply pending migrations without creating a new one:

```bash
bun run db:deploy
```

Check the status of the migrations:

```bash
bun run db:status
```

Reset the database and reapply every migration plus the seed (deletes all data):

```bash
bun run db:reset
```

Inspect your database in the browser:

```bash
bun run db:studio
```

## Seed

Populate the database with the demo data:

```bash
bun run db:seed
```

The seed is idempotent (it upserts by email), so it can be run multiple times.
It creates the 16 demo users (`usr_0001` to `usr_0016`) and every one of them
uses `Password123!` as the password. Passwords are stored hashed with scrypt.

## Admin users

The admin users CRUD (`/admin/users`) is backed by Prisma:

- `src/app/admin/users/(services)/users.repository.ts` holds the queries and
  never selects `passwordHash`.
- `src/app/admin/users/(services)/*.api.ts` validate input, hash passwords and
  map Prisma errors (`P2002`, `P2025`) to HTTP-like status codes.
- Server actions invalidate the `admin-users` cache tag after every mutation.

`users.db.ts` is kept as an in-memory helper for reference, but no service
imports it anymore.
