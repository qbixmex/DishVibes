This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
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
bunx prisma migrate deploy
```

Reset the database and reapply every migration (deletes all data):

```bash
bun run db:reset
```

Inspect your database in the browser:

```bash
bun run db:studio
```
