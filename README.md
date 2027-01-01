This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
bun run dev
```

## Scripts

| Script | Description |
| --- | --- |
| `bun run dev` | Start the development server at http://localhost:3000. |
| `bun run build` | Create a production build. |
| `bun run start` | Serve the production build. |
| `bun run lint` | Run ESLint over the project. |
| `bun run type-check` | Type-check the project with `tsc --noEmit`. |
| `bun run test` | Run the Vitest suite once. |
| `bun run test:watch` | Run Vitest in watch mode. |
| `bun run test:ui` | Open the Vitest UI. |
| `bun run db:generate` | Generate Prisma Client. |
| `bun run db:migrate` | Create and apply a new migration (`bun run db:migrate --name <name>`). |
| `bun run db:push` | Push the schema to the database without creating a migration. |
| `bun run db:deploy` | Apply pending migrations. |
| `bun run db:status` | Show the status of the migrations. |
| `bun run db:seed` | Seed the database with the demo data. |
| `bun run db:reset` | Drop the database, reapply every migration and run the seed. |
| `bun run db:studio` | Open Prisma Studio in the browser. |

`postinstall` runs `prisma generate` automatically, so `.env` must exist before
installing the dependencies.

## Testing

Run the whole suite once:

```bash
bun run test
```

Watch mode and the interactive UI:

```bash
bun run test:watch
bun run test:ui
```

Tests live in `src/tests` and mirror the app structure. Server actions are
tested by mocking the services in `(services)`, while the services and the
Prisma repository mock `@/lib/prisma`.

Before pushing, run the full set of checks:

```bash
bun run lint
bun run type-check
bun run test
```

## Environment

Copy the example environment file and adjust the credentials if needed:

```bash
cp .env.example .env
```

`DB_USER`, `DB_PASSWORD` and `DB_NAME` are read by Docker Compose, while
`DATABASE_URL` is used by Prisma. Both must point to the same database and
credentials.

The admin dish form uploads images to Cloudinary. Set `CLOUDINARY_URL` in `.env` using
the format `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`, or set
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` individually.
The separate variables take precedence over `CLOUDINARY_URL`. Without complete
credentials the upload action reports that image uploads are not configured.

Then install the dependencies with `bun install`.

### Google sign-in

Social sign-in uses Better Auth's Google provider. Create an OAuth client of
type **Web application** in Google Cloud (Google Auth Platform → Clients) and
copy its credentials into `.env`:

| Variable | Description |
| --- | --- |
| `GOOGLE_CLIENT_ID` | OAuth client ID from Google Cloud. |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret. Keep it server-side only. |

Register these URLs on the OAuth client:

- **Authorized JavaScript origins**: `http://localhost:3000` in development and
  `https://<your-domain>` in production.
- **Authorized redirect URIs**:
  `http://localhost:3000/api/auth/callback/google` in development and
  `https://<your-domain>/api/auth/callback/google` in production.
  `https://<your-domain>` is a placeholder: replace it with the real domain
  before deploying.

`BETTER_AUTH_URL` must match the origin the app is served from. While the
Google app is in **Testing** status, only emails added as **Test users** can
sign in; publish the app to allow any Google account.

After Google redirects back, `/auth/callback` sends admins to the dashboard and
regular users to their profile, respecting a safe `next` path. Existing
email/password accounts are automatically linked when Google returns a
verified email for the same address.

### Real-time order notifications

New orders are pushed to the admin panel through
[Pusher Channels](https://pusher.com/channels). It is a managed WebSocket service
with a free Sandbox plan (200k messages/day, 100 concurrent connections), so the
app does not need to host a long-running server and keeps working on Vercel.

Create a free app in the Pusher dashboard and copy its App Keys into `.env`:

| Variable | Description |
| --- | --- |
| `PUSHER_APP_ID` | App ID from the Pusher dashboard. |
| `PUSHER_KEY` | Public key used server-side. |
| `PUSHER_SECRET` | Private secret. Never expose it to the browser. |
| `PUSHER_CLUSTER` | Cluster shown in the dashboard (for example `us2`). |
| `NEXT_PUBLIC_PUSHER_KEY` | Same value as `PUSHER_KEY`, used by the browser. |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | Same value as `PUSHER_CLUSTER`. |

The checkout action triggers `order:new` on the `orders` channel with
`after()`, so a slow or unavailable Pusher never delays or fails the customer
order. The admin layout subscribes with `pusher-js`, plays a sound, shows a
toast and refreshes the orders table.

To test it without placing a real order, open the Pusher dashboard, go to the
Debug Console, use the Event Creator on channel `orders`, event `order:new`, and
send `{"id":"test","orderNumber":"DV-TEST"}`.

`backend/` contains an optional Socket.io alternative. It is not used by the
frontend anymore and only makes sense if you deploy it to an always-on host.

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
It creates 16 demo users (`usr_0001` to `usr_0016`) and every one of them
uses `Password123!` as the password. Passwords are stored hashed with scrypt.
It also seeds the 9 initial categories (upserted by `slug`), including their
aliases, icon and a 1-based `sortOrder` (1 to 9), and the 64 demo dishes
(upserted by `slug`) with their existing ids, images, prices and categories.

## Admin users

The admin users CRUD (`/admin/users`) is backed by Prisma:

- `src/app/admin/users/(services)/users.repository.ts` holds the queries and
  never selects `passwordHash`.
- `src/app/admin/users/(services)/*.api.ts` validate input, hash passwords and
  map Prisma errors (`P2002`, `P2025`) to HTTP-like status codes.
- Server actions invalidate the `admin-users` cache tag after every mutation.

`users.db.ts` is kept as an in-memory helper for reference, but no service
imports it anymore.

## Admin categories

The admin categories CRUD (`/admin/categories`) is backed by Prisma:

- `prisma/schema.prisma` defines `Category` with `name` and `slug` unique,
  `aliases` as a Postgres text array, a persisted Lucide `icon` name and a
  1-based `sortOrder`.
- `src/app/admin/categories/(services)/categories.repository.ts` holds the
  queries, normalizes `name`, `slug`, `aliases` and `icon`, and assigns the
  next `sortOrder` when the form leaves it empty.
- `src/app/admin/categories/(services)/*.api.ts` validate uniqueness of name,
  slug and global aliases, and map Prisma errors (`P2002`, `P2025`) to
  HTTP-like status codes.
- Server actions invalidate the `admin-categories` and `admin-category-<id>`
  cache tags after every mutation.
- The list can be reordered with drag and drop when no search is active. The
  visible page is reordered in place; selecting `All` loads every category so
  any row can move across pages. The new order is persisted contiguously (1..N)
  in a transaction and stale payloads are rejected. A search term disables the
  handles until it is cleared.
- The page size lives in the `perPage` URL param: `12/24/50/100/All` (12 by
  default). The footer shows `Showing 1–12 of 24 categories`, the pagination in
  the middle and the page-size selector on the right.
- The icon catalog lives in `src/shared/constants/category-icons.ts`: around 54
  food, drink and appliance icons grouped by topic and rendered through a
  searchable picker.
- The public pages read the same rows through
  `src/app/(public)/(services)/fetch-public-categories.ts`, cached with
  `'use cache'` under the `admin-categories` tag so the admin mutations refresh
  them. The `Featured` row (`slug: "featured"`) is still the pseudo-category
  whose dishes are the featured ones.

## Admin dishes

The admin dishes CRUD (`/admin/dishes`) is backed by Prisma:

- `prisma/schema.prisma` defines `Dish` with unique `name`/`slug`, a `Decimal(10,2)`
  price, `featured`, `isActive`, `aliases`, a 1-based `sortOrder` scoped to its
  category and a required `categoryId` that restricts deleting categories that
  still have dishes.
- `src/app/admin/dishes/(services)/dishes.repository.ts` holds the queries,
  normalizes `name`, `slug` and `aliases`, maps the price to a number and
  assigns the next free `sortOrder` inside the selected category. The list is
  grouped by category and supports search, category and featured filters with
  pagination.
- `src/app/admin/dishes/(services)/*.api.ts` validate uniqueness of name and
  slug, reject duplicated sort orders inside a category and map Prisma errors
  (`P2002`, `P2003`, `P2025`) to HTTP-like status codes.
- The list can be reordered with drag-and-drop when a category is selected and
  no search or featured filter is active. That view loads the whole category
  (without pagination); the new order is persisted contiguously (1..N) in a
  transaction and the API rejects stale payloads.
- The page size lives in the `perPage` URL param: `8/12/24/50/100/All` for all
  dishes and `8/12/24/All` for a selected category. `All` loads every matching
  dish without pagination. The table footer shows `Showing 1–8 of 24 dishes`,
  the pagination in the middle and the page-size selector on the right.
- `src/app/admin/dishes/(actions)/upload-dish-image.action.ts` validates the
  file (JPEG, PNG, WebP or AVIF, up to 5 MB) and uploads it to Cloudinary under
  `dish-vibes/dishes`.
- Server actions invalidate the `admin-dishes` and `admin-dish-<id>` cache tags
  after every mutation.
- The list exposes inline switches to toggle `featured` and `isActive` without
  opening the edit form; both reuse the same cache invalidation.
- The shared dish type is split into the Prisma `Dish` and the public
  `PublicDish` projection. `StaticDish` remains as an alias used by the seed
  fixtures.

## Public checkout

The checkout is still built on the client-side order store, but placing an
order now persists it:

- `src/shared/stores/order-store.ts` keeps the cart in `localStorage` until the
  customer presses `Place order`. Editing the cart never touches the database.
- `src/app/(public)/checkout/(actions)/submit-order.action.ts` validates the
  customer data, re-prices every line with the current database prices and
  rejects unavailable dishes or quantities outside `1..20`.
- The order is created with a unique `DV-XXXXXX` number in `pending` status,
  together with a snapshot (`dishName`, `unitPrice`, `quantity` and
  `specialInstructions`) of every line.
- The action invalidates the `admin-orders` tag and the cart is cleared only
  after the order was persisted, so a failed checkout keeps the customer cart
  intact.
- Promo codes are still the mocked `PROMO_CODES` in
  `src/shared/constants/order.ts`; the `Promo Codes` CRUD is left for a future
  iteration.

## Admin orders

The admin orders area (`/admin/orders`) is backed by Prisma:

- `prisma/schema.prisma` defines `Order` (unique `orderNumber`, `OrderStatus`,
  `FulfillmentType`, customer and delivery fields, Decimal totals and optional
  promo code) and `OrderItem` (optional `dishId` plus a dish snapshot and a
  1-based `position`). Deleting a dish keeps historical orders through
  `onDelete: SetNull`; deleting an order cascades its lines.
- `src/app/admin/orders/(services)/orders.repository.ts` lists orders newest
  first with search by number/customer/phone/email and status filtering, loads
  the details, lists the active dishes available to add and replaces the lines
  and totals atomically when an order is edited.
- `src/app/admin/orders/(services)/*.api.ts` validate page sizes, quantities,
  editable statuses and active dishes. Existing lines are re-priced with the
  current menu prices; a deleted dish keeps its original snapshot. Totals are
  recalculated with the saved promo code and the current tax rules.
- Orders start in `pending`. The admin can move them to `confirmed`,
  `preparing`, `ready`, `completed` or `cancelled`; `completed` and `cancelled`
  orders become read-only. Admins can also hard-delete an order created by
  mistake.
- The admin edit form can change the customer/delivery data, update quantities,
  remove lines and add active dishes. Prices and the customer's special
  instructions are never editable.
- Server actions invalidate the `admin-orders` and `admin-order-<id>` cache
  tags after every mutation, and the public checkout invalidates
  `admin-orders` when a new order is created.

## Public dishes

The public pages read dishes from Prisma through
`src/app/(public)/(services)/dishes.repository.ts` and the cached wrappers in
`src/app/(public)/(services)/fetch-public-dishes.ts`:

- `findPublicDishCatalog()` returns every active dish ordered by category and
  dish `sortOrder`. The homepage, menu and search panel share the cached
  catalog, so the search stays client-side over a single cached read.
- `findPublicDishBySlug()` and `findPublicDishSlugs()` back the dish detail
  page and its `generateStaticParams`; inactive dishes are not exposed.
- `findPublicDishesByIds()` is used by the checkout action to re-price the
  order from the current database prices and to reject unavailable dishes.
- The read wrappers are cached with `'use cache'`, `cacheLife('max')` and both
  the `admin-dishes` and `admin-categories` tags, so admin dish and category
  mutations refresh the public lists.
- `src/shared/data/*` is now only seed and test fixture input; no public page
  imports it.
