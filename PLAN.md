# ABAP Academy — Implementation Plan

## Context

An open-source, web-based learning platform for ABAP and SAP development. Goal is a polished, self-hostable academy that lowers the barrier to entry for ABAP learners worldwide, with a long-term vision of SAP acquisition. The platform will combine structured courses, live in-browser ABAP execution, reference documentation, and community-sourced examples — backed by a consulting-company sponsorship model.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Bun |
| Framework | TanStack Start + Vinxi (SSR, server functions, file-based routing) |
| UI | React 19 + shadcn/ui + Tailwind CSS v4 |
| Database | SQLite via Drizzle ORM (`drizzle-orm/better-sqlite3`) |
| Auth | better-auth (email/password + OAuth; SQLite adapter) |
| State / Data | TanStack Query + TanStack Router loaders |
| Live Runtime | OpenABAP (WebAssembly, iframe sandbox) |
| Package Manager | Bun |
| Deployment | Single-binary / Docker (SQLite file on volume) |

---

## Project Scaffold

```
abap-academy/
├── app/
│   ├── routes/                   # TanStack Start file-based routing
│   ├── components/               # Shared shadcn + custom components
│   ├── lib/                      # DB, auth, utilities
│   │   ├── db/                   # Drizzle schema + client
│   │   ├── auth/                 # better-auth config
│   │   └── rbac.ts               # Role helpers
│   ├── server/                   # Server functions (createServerFn)
│   └── styles/
├── public/
│   └── openabap/                 # WASM assets for live runtime
├── drizzle/                      # Migration files
├── app.config.ts                 # Vinxi / TanStack Start config
├── drizzle.config.ts
└── package.json
```

---

## Database Schema (Drizzle + SQLite)

### Core tables

```
users          id, email, name, avatar_url, role (enum: user|author|admin), created_at
sessions       (managed by better-auth)
accounts       (managed by better-auth, OAuth providers)

courses        id, slug, title, description, excerpt, thumbnail, level (enum),
               module_id, author_id, published, created_at, updated_at
lessons        id, course_id, slug, title, content_mdx, order, type (text|video|interactive),
               published, created_at
user_progress  user_id, lesson_id, completed_at
user_enrollments user_id, course_id, enrolled_at

tutorials      id, slug, title, content_mdx, category, author_id, published, created_at
doc_modules    id, slug, title, description, priority, icon
doc_pages      id, module_id, slug, title, content_mdx, order, created_at
examples       id, slug, title, description, code, category (enum), tags (JSON), author_id, created_at

sponsors       id, company, logo_url, website_url, tier (enum: bronze|silver|gold|platinum),
               active, created_at
```

### RBAC roles
- `user` — read published content, track progress
- `author` — create/edit own courses, tutorials, examples
- `admin` — full access, manage all content + sponsors + users

---

## Page Map

### Public / Marketing

| Route | Purpose |
|---|---|
| `/` | Landing page — hero, feature grid, module overview, sponsor strip, CTA |
| `/courses` | Course catalog with filter by level/module |
| `/tutorials` | Tutorial listing, filterable by category |
| `/docs` | Documentation hub — module cards |
| `/examples` | ABAP example browser with tag/category filter |
| `/playground` | Standalone live ABAP editor (OpenABAP WASM) |
| `/sponsors` | Consulting company sponsor showcase |

### Course & Lesson Flow

| Route | Purpose |
|---|---|
| `/courses/:slug` | Course overview — syllabus, author bio, enroll CTA |
| `/courses/:slug/lessons/:lessonSlug` | Lesson reader — MDX content, progress tracking, optional embedded playground |

### Tutorial & Docs

| Route | Purpose |
|---|---|
| `/tutorials/:slug` | Full tutorial page with MDX, code blocks, breadcrumb |
| `/docs/:module` | Module doc index — topic list sidebar |
| `/docs/:module/:topic` | Individual doc page with prev/next nav |

### Examples

| Route | Purpose |
|---|---|
| `/examples/:category` | Category view (basics, oop, amdp-hana, alv, bapis…) |
| `/examples/:slug` | Example detail — code block, description, live-run button |

### Auth

| Route | Purpose |
|---|---|
| `/signin` | Email/password + OAuth sign-in form |
| `/signup` | Registration — name, email, password |
| `/verify-email` | Email verification landing |
| `/reset-password` | Password reset flow |

### User (authenticated)

| Route | Purpose |
|---|---|
| `/dashboard` | Enrolled courses, progress, recent activity |
| `/profile` | Edit name, avatar, bio |

### Author (role: author | admin)

| Route | Purpose |
|---|---|
| `/author` | Author dashboard — my courses, tutorials, examples |
| `/author/courses/new` | Course creation wizard |
| `/author/courses/:id/edit` | Edit course metadata + lesson order |
| `/author/courses/:id/lessons/new` | Create lesson (MDX editor) |
| `/author/courses/:id/lessons/:lessonId/edit` | Edit lesson |
| `/author/tutorials/new` | Create tutorial |
| `/author/tutorials/:id/edit` | Edit tutorial |
| `/author/examples/new` | Submit code example |

### Admin (role: admin only)

| Route | Purpose |
|---|---|
| `/admin` | Admin dashboard — stats overview |
| `/admin/users` | User list, role assignment, ban |
| `/admin/courses` | All courses — publish/unpublish/delete |
| `/admin/docs` | Manage doc modules + pages |
| `/admin/sponsors` | Add/edit sponsor entries, tier management |
| `/admin/authors` | Grant/revoke author role |

---

## Feature Breakdown

### 1. Landing Page (`/`)
- Full-width hero with tagline, CTA buttons (Start Learning / View Playground)
- Feature grid (courses, playground, docs, examples, community)
- SAP module cards linking to docs sections
- Course highlights (latest/featured)
- Sponsor strip (logos linking to `/sponsors`)
- **Footer disclaimer** (prominent, styled differently): _"This is an independent, community-driven project. Not affiliated with or endorsed by SAP SE."_

### 2. Courses
- MDX-based lesson content (rendered server-side)
- Sidebar with lesson list + progress indicators
- Optional embedded mini-playground per lesson (same WASM iframe, scoped)
- Enrollment tracked in `user_enrollments`; progress in `user_progress`

### 3. Live ABAP Playground (OpenABAP)
- Sandboxed `<iframe>` embedding OpenABAP WASM (served from `/public/openabap/`)
- postMessage API between host page and iframe for code injection / result reading
- Editor: CodeMirror 6 with ABAP syntax highlighting
- Output panel: console log + runtime errors
- Shareable links via URL-encoded code param
- Embedded variant usable inside lesson pages

### 4. Documentation
**Priority 1 — ship with initial launch:**
- ABAP Language Basics (data types, variables, control flow, internal tables, selects, work areas)
- ABAP OOP (classes, interfaces, inheritance, factory pattern, singleton, observer)

**Priority 2 — stub pages with "coming soon" + contributor link:**
- ABAP for HANA (CDS Views, AMDP, managed associations, annotations)
- HANA SQL Script (scalar/table UDFs, procedures)
- Business Modules (FI/CO basics, MM purchasing cycle, SD order-to-cash — high-level ABAP hooks)

### 5. Code Examples
Categories (enum):
- `basics` — internal tables, field symbols, work areas
- `database` — SELECT variants, joins, subqueries, buffering
- `oop` — class patterns, interfaces, method chaining
- `amdp-hana` — AMDP methods, CDS, HANA-specific SQL
- `alv` — classical + OOP ALV grid
- `enhancements` — BAdIs, user exits, implicit enhancements
- `bapis` — common BAPI calls, commit/rollback pattern
- `forms` — Smart Forms, Adobe Forms stubs
- `fiori-rap` — RAP behavior definitions, OData exposure

Each example has a "Run in Playground" button that pushes the code into the OpenABAP iframe.

### 6. RBAC Implementation
- Role stored on `users.role` column
- Server functions check role before mutation
- Route-level guards via TanStack Router `beforeLoad` — redirect to `/signin` or `/` on insufficient role
- UI elements conditionally rendered based on session role (no security logic in UI)

### 7. Sponsorship / Ads
- `sponsors` table with tiers (bronze → platinum)
- Sponsor components:
  - `<SponsorBanner>` — horizontal strip in footer / sidebar
  - `<SponsorCard>` — grid item on `/sponsors` page
  - `<SponsorSidebar>` — optional sidebar slot on doc/example pages
- No third-party ad network; all self-managed via `/admin/sponsors`
- Sponsored content label clearly distinguishes editorial from paid

### 8. Author System
- Users with `role: author` get access to `/author/*` routes
- Author profile: bio, expertise tags, avatar — shown on course/tutorial pages
- Admin grants author role via `/admin/authors`
- Authors can only edit their own content; admins can edit all

---

## Key Shared Components (shadcn + custom)

```
<MdxRenderer />           — renders MDX lesson/doc/tutorial content
<CodeBlock />             — syntax highlighted code with copy + "Run" button
<PlaygroundIframe />      — OpenABAP WASM sandbox iframe
<LessonSidebar />         — course lesson nav with progress
<DocSidebar />            — doc module/topic nav tree
<CourseCard />            — course listing card
<ExampleCard />           — code example card
<SponsorBanner />         — sponsor strip
<RoleBadge />             — author/admin chip
<ProgressBar />           — lesson completion ring/bar
<Footer />                — includes SAP disclaimer
```

---

## Implementation Phases

### Phase 0 — Scaffold (Day 1)
1. `bun create tanstack/start@latest` with Vinxi
2. Add shadcn/ui, Tailwind v4, better-auth
3. Configure Drizzle + SQLite; run initial migration
4. Set up better-auth routes + session middleware
5. Seed admin user

### Phase 1 — Core Auth + Landing (Week 1)
- Sign-in / sign-up / reset-password pages
- Landing page with hero, feature grid, SAP module cards, sponsor strip, footer disclaimer
- Basic nav with auth state

### Phase 2 — Courses + Lessons (Week 2–3)
- `/courses` catalog + `/courses/:slug` overview
- Lesson reader with MDX + sidebar progress
- Enrollment + progress tracking server functions
- Author CRUD for courses and lessons (MDX editor using CodeMirror or a simple textarea)

### Phase 3 — Playground (Week 3–4)
- Integrate OpenABAP WASM into `/public/openabap/`
- `<PlaygroundIframe />` component with postMessage bridge
- Standalone `/playground` page
- Embed button on example + lesson pages

### Phase 4 — Docs + Examples (Week 4–5)
- `/docs` hub + module pages (ABAP Basics + OOP full content)
- Stub pages for HANA/AMDP + Business Modules
- `/examples` browser + individual example pages with live-run
- Author example submission form

### Phase 5 — Admin + Sponsors (Week 5–6)
- Full `/admin` dashboard
- Sponsor management + `<SponsorBanner>` placement
- Author role granting
- Doc page CMS (admin-only MDX editor)

### Phase 6 — Polish + Launch
- SEO meta tags (TanStack Start Head API)
- Sitemap generation
- Dark mode (shadcn built-in)
- Mobile responsive audit
- Lighthouse pass

---

## SAP Disclaimer (Footer — non-negotiable)

```
"ABAP Academy is an independent, community-driven open-source project.
It is not affiliated with, sponsored by, or endorsed by SAP SE or its subsidiaries.
SAP and ABAP are registered trademarks of SAP SE."
```

Style: smaller text, muted color, clearly separated from marketing content. Present on every page via shared `<Footer />`.

---

## Deployment (MVP)

- `bun build` → single output bundled by Vinxi
- SQLite file at `./data/academy.db` (Docker volume mount)
- `Dockerfile`: `FROM oven/bun:alpine`, copy build, expose 3000
- Optionally: Railway / Render / Fly.io one-click deploy

---

## Out of Scope (for now)

- Video hosting (embed YouTube/Vimeo links as placeholder)
- Payment / subscriptions (free MVP)
- Community forum / comments (add later)
- Multi-language i18n
