# Second Take

An independent film review publication and cinema discovery platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Sanity CMS**.

---

## 1. Project Overview

**Second Take** reproduces an editorial print-inspired film publication designed around warm off-white surfaces (`#F7F4ED`), muted terracotta accents (`#A33C32`), hairline rules (`#C9BEB0`), and high-contrast editorial typography (`Instrument Serif` and `Geist`).

All editorial content—movies, genres, authors, scored and unrated reviews, sub-ratings (`Story`, `Performances`, `Visuals`), spoilers, and page layouts—is modeled in **Sanity CMS** and queried via **GROQ**.

---

## 2. Quick Start

### Option 1: Instant Local Preview (Zero External Setup)

The app runs out of the box using `groq-js` against the bundled dataset (`sanity/seed/dataset.json`):

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to browse `/` (Grid), `/films` (List), `/reel` (Auto-Looping Reel), `/films/the-quiet-harbor`, and `/reviews/where-the-tide-keeps-secrets`.

### Option 2: Connect Your Own Sanity CMS & Seed Sample Content

1. Create a free project with dataset `production` at [sanity.io/manage](https://www.sanity.io/manage).
2. In **API -> CORS origins**, add `http://localhost:3000` (and your Vercel domain if deployed) with **Allow credentials** enabled.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET=production`, and `SANITY_API_WRITE_TOKEN` (Editor role).
4. Seed all 18 films, images, reviews, authors, genres, and editorial pages:

```bash
npm run seed
```

5. Restart `npm run dev` and open [http://localhost:3000/studio](http://localhost:3000/studio) to edit content live.

---

## 3. How Content & Reusable Blocks Work

Pages are built dynamically from ordered **Content Blocks** defined in Sanity (`sanity/schemas/editorialPage.ts`) and rendered by `src/components/cms/PageRenderer.tsx`:

| Schema / Block | Purpose | Where It Renders |
| :--- | :--- | :--- |
| `movie` | Title, still, year, genre, runtime, synopsis, editorial note, `Editor's Pick`, `Featured` | Hero, Grid cards, List rows, Reel, `/films/[slug]` |
| `review` | Headline, author, overall/sub-ratings, rich Portable Text body, spoiler note, status | `/films/[slug]#reviews`, `/reviews/[slug]` |
| `author` / `genre` | Critic bio/avatar and film taxonomy referenced by reviews and movies | Detail pages and filter dropdowns |
| `heroBlock` | Displays the most recently updated `Editor's Pick` film (or explicit page override) | Top spotlight section |
| `filmCollectionBlock` | Switchable `Presentation Layout` (`grid`, `list`, `reel`), items per page, filters, pagination | `/`, `/films`, `/reel` |
| `featuredFilmsBlock` / `latestReviewsBlock` / `editorialTextBlock` | Optional curated film strips, recent review dispatches, and rich-text editorial copy | Configurable on any `editorialPage` |

**Quick CMS Verification Steps in `/studio`:**
- **Switch Homepage Layout:** Open **Editorial Pages -> Second Take (`home`) -> Content Blocks -> Discover films** and change `Presentation Layout` (`Film Card Grid`, `Editorial List`, or `Auto-Looping Reel`), then click **Publish**.
- **Switch Hero & Highlighted Card:** Toggle `Editor's Pick` on any **Movie** and click **Publish**. Both the top Hero spotlight and the single highlighted terracotta card update together automatically.

---

## 4. Technology Stack

- **Framework:** Next.js 16 (App Router, Server Components, ISR & tag revalidation)
- **Language:** TypeScript (strict mode + `noUncheckedIndexedAccess`)
- **UI & Styling:** React 19, Tailwind CSS v4, CSS custom properties
- **CMS:** Sanity v6 (`next-sanity`, `@sanity/client`, `@sanity/image-url`, embedded Sanity Studio at `/studio`)
- **Query Engine:** Sanity GROQ (plus `groq-js` for local seed-dataset evaluation when Sanity credentials are unset)
- **Icons:** Lucide React + custom precision half-star SVG rating component
- **Testing & QA:** Playwright E2E tests, GROQ & schema assertions (`scripts/verify-cms.ts`), TypeScript (`tsc --noEmit`), ESLint

---

## 5. Features

- **Editorial Hero ("Editor's Pick"):** Featured film spotlight with responsive desktop two-column and mobile stacked ordering, rating summary, and direct review link. Automatically selects the most recently updated film marked `Editor's Pick` in Sanity CMS (or an explicit page-level `Featured Movie Override`), keeping the Hero and the single highlighted terracotta card synchronized.
- **Multi-Layout Film Discovery (Reusable CMS Block):**
  - The **`Film Collection Block`** (`filmCollectionBlock`) renders dynamically in any of three presentation layouts configured in Sanity Studio, and all three are pre-wired across dedicated preview routes:
    - **Grid Layout (`/`)**: 45-degree chamfered two-piece ticket-stub film cards (`6` films per page), single CMS-synced terracotta card highlighting, result count (`Showing 1–6 of 18 films`), and responsive pagination (edge-aligned arrows on mobile, automatic ellipsis windowing above 5 pages).
    - **Editorial List Layout (`/films`)**: Horizontal directory rows with 3:2 thumbnails, metadata, and star/unrated indicators.
    - **Auto-Looping Reel (`/reel`)**: Sub-pixel accurate sliding carousel (`Auto-looping reel · Hover to pause` on desktop, `Auto-looping reel · Use arrows to step` on mobile) with seamless infinite wrap, responsive arrow placement, position indicators, and `prefers-reduced-motion` support.
- **Custom Editorial Filters, Sorting & Pagination:** Custom accessible `Select` dropdown controls (`Genre`, `Release year`, `Sort`) synchronized via URL parameters (`?genre=&year=&sort=&page=`), sorting (`Highest rated`, `Newest first`, `Oldest first`, `Title (A–Z)`, `Editor's order`), automatic page reset on filter change, and strict unrated-last ordering under rating sorts.
- **Interactive Card Actions:**
  - `View note`: Opens an accessible editorial note dialog with `Tab`/`Shift+Tab` keyboard focus trap, scroll-lock scrollbar width compensation (`0px` horizontal layout shift), `{ preventScroll: true }` focus restoration, and scrollable `100dvh` sizing on compact mobile screens.
  - `Read review`: Displayed on the highlighted featured card to jump directly to the film's review section.
  - `⋮` Overflow menu: Public-facing actions (`View editorial note`, `Read review` / `Film details`, and `Copy link` with clipboard fallback).
- **Film & Review Pages:**
  - `/films/[slug]`: Film hero, metadata, aggregate review score, rich Portable Text critic body (`strong`, `em`, `underline`, `strike-through`, `code`, lists, headings, blockquotes, sanitized links), `Story` / `Performances` / `Visuals` half-star sub-ratings, and smooth accordion `Show spoilers` / `Hide spoilers` commentary toggle.
  - `/reviews/[slug]`: Standalone critic dispatch with author biography, consistent effective rating calculation, and spoiler discussion.
- **Sanity Studio & On-Demand Revalidation:** Embedded Studio at `/studio` and header-authenticated (`x-sanity-webhook-secret` / `Authorization: Bearer`) `POST /api/revalidate` webhook handler for instant cache invalidation.
- **SEO & Accessibility:** Dynamic `generateMetadata`, Open Graph/Twitter cards, `sitemap.xml`, `robots.txt`, JSON-LD (`WebSite` and `Movie` schemas), semantic landmarks, keyboard navigation, and WCAG 2.2 AA color contrast.

---

## 6. Project Structure

```text
├── public/
│   └── images/films/            # 6 Figma film stills + 11 sample stills
├── sanity/
│   ├── env.ts                   # Sanity environment resolution
│   ├── seed/
│   │   └── dataset.json         # 18 films, 13 reviews, 5 genres, 4 authors, 3 pages
│   └── schemas/
│       ├── author.ts
│       ├── editorialPage.ts
│       ├── genre.ts
│       ├── movie.ts
│       ├── review.ts
│       ├── index.ts
│       └── blocks/              # Reusable CMS page builder blocks
│           ├── editorialTextBlock.ts
│           ├── featuredFilmsBlock.ts
│           ├── filmCollectionBlock.ts
│           ├── heroBlock.ts
│           └── latestReviewsBlock.ts
├── scripts/
│   ├── export-ndjson.ts         # Generates NDJSON bundle for Sanity CLI import
│   ├── seed-sanity.ts           # Uploads images and seeds documents to Sanity
│   └── verify-cms.ts            # Asserts GROQ projections, ratings, and filter sorting
├── src/
│   ├── app/
│   │   ├── api/revalidate/      # Sanity webhook revalidation endpoint
│   │   ├── films/
│   │   │   ├── page.tsx         # Films index (Editorial List layout)
│   │   │   └── [slug]/page.tsx  # Film detail & reviews page
│   │   ├── reel/page.tsx        # Auto-looping editorial reel page
│   │   ├── reviews/[slug]/      # Standalone review article page
│   │   ├── studio/[[...tool]]/  # Embedded Sanity Studio
│   │   ├── error.tsx
│   │   ├── globals.css          # Centralized design tokens & ticket-stub CSS
│   │   ├── layout.tsx           # Font loading (Instrument Serif, Geist) & metadata
│   │   ├── not-found.tsx
│   │   ├── page.tsx             # Homepage (Editorial Grid layout)
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── cms/                 # Dynamic Sanity block renderer
│   │   ├── films/               # Card, Grid, List, Reel, Still, Filters, Pagination, Stars, Modal
│   │   ├── home/                # FeaturedFilm, DiscoverFilms
│   │   ├── layout/              # Header
│   │   ├── reviews/             # ReviewSection, PortableBody, SpoilerToggle
│   │   └── ui/                  # Shared Button, Container, and custom Select primitives
│   └── lib/sanity/
│       ├── client.ts
│       ├── fetchers.ts
│       ├── image.ts
│       ├── localDataset.ts      # groq-js local dataset evaluator
│       ├── queries.ts
│       ├── ratings.ts
│       ├── searchParams.ts
│       └── types.ts
├── tests/
│   └── e2e.spec.ts              # Playwright E2E and responsive tests
├── sanity.config.ts
└── .env.example
```

---

## 7. Prerequisites

- **Node.js:** `20.x` or `24.x` (tested on `v24.20.0`)
- **npm:** `10.x` or `11.x`
- A free [Sanity.io](https://www.sanity.io/) project (required for live CMS editing and Studio hosting; the frontend also supports running local GROQ queries against `sanity/seed/dataset.json` before Sanity credentials are connected).

---

## 8. Installation Instructions

```bash
npm install
```

---

## 9. Environment Variable Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure the variables in `.env.local`:

| Variable | Required | Description | How to obtain |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | For live Sanity | Sanity Project ID | Sanity Manage -> Project Overview |
| `NEXT_PUBLIC_SANITY_DATASET` | For live Sanity | Dataset name (`production`) | Sanity Manage -> Datasets |
| `SANITY_API_VERSION` | Optional | GROQ API date (`2025-05-01`) | Keep default `2025-05-01` |
| `SANITY_API_READ_TOKEN` | Optional | Server-side read token | Sanity Manage -> API -> Tokens (Viewer role) |
| `SANITY_API_WRITE_TOKEN` | For seeding | Write token used ONLY by `npm run seed` | Sanity Manage -> API -> Tokens (Editor role) |
| `SANITY_REVALIDATE_SECRET` | For webhooks | Shared secret authenticating `POST /api/revalidate` | Generate with `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical base URL (e.g. `https://secondtake.example.com`) | Your production or local URL |

> **Security:** Never expose `SANITY_API_READ_TOKEN`, `SANITY_API_WRITE_TOKEN`, or `SANITY_REVALIDATE_SECRET` with a `NEXT_PUBLIC_` prefix.

---

## 10. Local Development Instructions

Start the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000):

- **Home (Grid):** `/`
- **Films Index (Editorial List):** `/films`
- **Auto-Looping Reel:** `/reel`
- **Film Detail & Reviews:** `/films/the-quiet-harbor`
- **Standalone Review:** `/reviews/where-the-tide-keeps-secrets`
- **Sanity Studio:** `/studio`

> **Local fallback behavior:** If `NEXT_PUBLIC_SANITY_PROJECT_ID` is empty, `src/lib/sanity/fetchers.ts` executes the exact same GROQ queries locally via `groq-js` against `sanity/seed/dataset.json` so the app runs cleanly out of the box. Once `NEXT_PUBLIC_SANITY_PROJECT_ID` is configured, all queries automatically target Sanity Content Lake.

---

## 11. Sanity Project, Studio & Reviewer Access

1. Create a project at [sanity.io/manage](https://www.sanity.io/manage) with dataset `production`.
2. Add your local and production origins (`http://localhost:3000`, `https://your-domain.vercel.app`) under **API -> CORS origins** with **Allow credentials** enabled so embedded `/studio` can authenticate.
3. Add `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET=production` to `.env.local`.
4. Navigate to [http://localhost:3000/studio](http://localhost:3000/studio) to sign in and manage **Movies**, **Reviews**, **Authors**, **Genres**, and **Editorial Pages**.
5. **Testing CMS Edits Live:**
   - **Switch Homepage Layout:** Open **Editorial Pages → Second Take (`home`) → Discover films → Presentation Layout** and toggle between `Film Card Grid`, `Editorial List`, and `Auto-Looping Reel`.
   - **Switch Highlighted Hero & Featured Card:** Toggle `Editor's Pick` on any **Movie** document (or set `Featured Movie Override` inside an Editorial Page's `Hero Block`). Both the homepage Hero and terracotta card update together.
6. **Granting Evaluator / Reviewer Access to `/studio`:**
   - Sanity Studio requires project-member authentication (you cannot disable auth cleanly without exposing write permissions). On Sanity's Free plan, you can invite up to **20 members** under [sanity.io/manage](https://www.sanity.io/manage) **→ Project → Members** using either **`Administrator`** (can edit and publish CMS test changes) or **`Viewer`** (read-only). For quick assessment review, invite the reviewer's email or create a dedicated demo Sanity account with `Administrator` access and share those demo credentials (never your personal credentials or `.env.local` tokens).

---

## 12. Sample Content Setup

### Option A: Automated Node Seeding (Recommended)

With `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, and `SANITY_API_WRITE_TOKEN` set in `.env.local`:

```bash
npm run seed
```

This idempotently uploads all local film stills from `public/images/films/` to Sanity's image asset pipeline and writes all **18 films** (13 rated, 5 unrated), **13 reviews**, **5 genres**, **4 authors**, and **3 editorial pages** (`home`, `films`, `reel`).

### Option B: NDJSON Export

```bash
npm run seed:export
npx sanity dataset import sanity/seed/second-take-sample.ndjson production --replace
```

---

## 13. CMS Webhook and Revalidation Setup

Second Take exposes `POST /api/revalidate` (`src/app/api/revalidate/route.ts`) using timing-safe HTTP header authentication (`x-sanity-webhook-secret` or `Authorization: Bearer`) and Next.js cache tags (`movies`, `reviews`, `genres`, `editorialPages`, `movie:<slug>`, `review:<slug>`). Updating `author` documents invalidates both `reviews` and `movies` cache tags.

1. In Sanity Manage, open **API -> Webhooks -> Create webhook**.
2. Set **URL** to `https://<your-domain>/api/revalidate`.
3. Set **Trigger on** to `Create`, `Update`, and `Delete`.
4. Set **Filter** to `_type in ["movie", "review", "genre", "author", "editorialPage"]`.
5. Set **Projection** to `{ _id, _type, "slug": slug.current }`.
6. Add an HTTP header:
   - **Name:** `x-sanity-webhook-secret`
   - **Value:** matching `SANITY_REVALIDATE_SECRET` in your environment.
7. Test locally by starting the production server (`npm run build && npm run start`) and posting:

```bash
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -H "x-sanity-webhook-secret: YOUR_SECRET" \
  -d '{"_type":"movie","slug":"the-quiet-harbor"}'
```

---

## 14. Production Build Instructions

Run TypeScript type checking, ESLint, and Next.js production build:

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

Run CMS/GROQ query & projection verification and Playwright end-to-end tests (`playwright.config.ts` launches a fresh production server on port `3005`, configurable via `PLAYWRIGHT_PORT`):

```bash
npx tsx scripts/verify-cms.ts
npm run test:e2e
```

---

## 15. Deployment Instructions (Vercel)

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import the repository into [Vercel](https://vercel.com/).
3. Configure all environment variables from `.env.example` in Vercel Project Settings.
4. Deploy.
5. Add your Vercel deployment URL to Sanity **API -> CORS origins** and update your Sanity Webhook URL to `https://<your-vercel-domain>/api/revalidate`.

---

## 16. Known Limitations

- **Local dataset mode without `.env.local`:** When `NEXT_PUBLIC_SANITY_PROJECT_ID` is unset, [fetchers.ts](src/lib/sanity/fetchers.ts) evaluates the project's GROQ queries locally via `groq-js` against `sanity/seed/dataset.json`. Once `.env.local` is configured and `npm run seed` is executed, all reads and images (`cdn.sanity.io`) are served directly from Sanity Content Lake.
- **Sample stills & missing-asset state:** Films 1–17 include 3:2 editorial stills stored in `public/images/films/`, while Film 18 (`After the Regatta`) intentionally omits a poster to exercise the graceful missing-still fallback state without layout shift.
- **Catalog Projection & Scaling:** Discovery routes (`/`, `/films`, `/reel`) fetch slim `MOVIE_CARD_PROJECTION` records (omitting full Portable Text `reviewBody` essays, `spoilerText`, and author bios, which load lazily on `/films/[slug]` and `/reviews/[slug]`). Computing dynamic averages across nested reviews and keeping all filter dropdown options populated works cleanly at small-to-medium editorial scale; scaling to 1,000+ titles would persist a denormalized `averageRating` field updated via Sanity webhooks so GROQ can perform native `[start...end]` slicing.
- **Sanity Studio Authentication:** Embedded Studio (`/studio`) authenticates via Sanity user accounts (`Google`, `GitHub`, or email/password). Make sure `http://localhost:3000` and your deployed URL are added under Sanity **API → CORS origins** with **Allow credentials** enabled, and invite evaluators in **Project → Members** if they need to edit live content on the deployed Studio.
