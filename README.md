# Artora — online painting gallery

An elegant storefront for original paintings and limited-edition prints: curated
collections, artist profiles, a filterable shop, a full cart and demo checkout,
wishlist, customer accounts and a studio dashboard.

Built with React 19, Vite, Tailwind CSS v4, motion and a small Hono Worker on
Cloudflare, deployed through Freebuff Sites.

## What is here

- **Home** (`/`): hero, eight collections, bestsellers, new arrivals, limited
  editions, featured artists, shop-by-category index, collector reviews and the
  newsletter.
- **Shop** (`/shop`): filter by collection, price, style, size, orientation,
  colour, artist, availability and limited editions; sort by featured, newest,
  price and bestsellers. Every filter lives in the URL.
- **Artwork page** (`/shop/:slug`): large artwork view with detail crops,
  description, dimensions, materials, edition (original or archival print),
  frame, quantity, add to cart, buy now, wishlist, delivery and returns, the
  artist's statement and related works.
- **Collections** (`/categories`) and **Artists** (`/artists`,
  `/artists/:slug`).
- **Cart** (`/cart`), slide-in cart drawer, and a validated **demo checkout**
  (`/checkout`): contact and address, standard or express delivery, card /
  transfer / studio reservation. The demo card is `4242 4242 4242 4242`; only
  its last four digits are stored.
- **Wishlist** (`/wishlist`), **account** (`/account`) with order history and
  saved works, and demo **sign in / create account** (`/login`).
- **Studio dashboard** (`/admin`): statistics, painting CRUD, artist CRUD,
  category editing, orders with status updates and customer overview. Demo
  access: `admin@artora.gallery` with any 6+ character password, or the
  one-click demo button.
- About (`/about`) and Contact (`/contact`) with a validated form, support
  details and FAQ.

Cart, wishlist, orders, accounts and dashboard edits are kept in
`localStorage`, so they survive a reload. This is a demo store — no payment is
taken and no customer data leaves the browser.

## Run it

```sh
bun install
bun run dev        # Vite + the Worker in workerd
bun run build      # dist/client (assets) + dist/artora/index.js (Worker)
bun run typecheck
```

## Edit it

- **`src/data.ts` holds the catalogue and every string.** `ARTWORKS`,
  `ARTISTS`, `COLLECTIONS`, `FRAMES`, `REVIEWS`, `FAQS`, `ABOUT`, `HOME`,
  shipping rules and storage keys. Paintings and artists added in the studio
  dashboard are stored in the browser and override the seed catalogue.
- **Artwork imagery** lives in `public/images/art/` (local JPEGs, so it always
  loads). Add a new file there and point an artwork's `image` at it. Artist
  portraits are generated editorial SVG illustrations in
  `src/components/art/Media.tsx`.
- **Design tokens** are in `src/styles.css`: ivory, warm sand, ink and antique
  gold, Cormorant Garamond display type with Jost for UI.
- **Pages** live in `src/pages/`; routes are in `src/App.tsx`.
- **`src/worker/index.ts`** validates and prices orders from the catalogue
  (`POST /api/orders`), and accepts contact (`POST /api/contact`) and newsletter
  (`POST /api/subscribe`) submissions. `/api/health` returns `{ ok: true }`.
  Everything else is served as the SPA.
- **`src/shared/pricing.ts`** holds cart pricing (editions, frames, delivery,
  tax) shared by the pages and the Worker; **`src/shared/validation.ts`** holds
  checkout, card, contact and newsletter rules.

## Deploy

`deploy.json` points at `dist/artora/index.js` and `dist/client`. Build, then
deploy with the `sites_deploy` tool.

demo .live:"https:https://artora.reckt-poision.workers.dev/
