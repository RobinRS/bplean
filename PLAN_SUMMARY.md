# ABAP Academy — High-Level Summary

## What

An open-source, web-based learning platform for ABAP and SAP development. Free to use, self-hostable, community-driven. Long-term goal: acquisition by SAP.

## Stack

| Layer | Choice |
|---|---|
| Runtime | Bun |
| Framework | TanStack Start + Vinxi (SSR, file-based routing) |
| UI | React 19 + shadcn/ui + Tailwind CSS v4 |
| Database | SQLite via Drizzle ORM |
| Auth | better-auth (email/password + OAuth) |
| Live Runtime | OpenABAP (WebAssembly, iframe sandbox) |

## 42 Routes across 6 areas

| Area | Routes |
|---|---|
| Public marketing | `/`, `/courses`, `/tutorials`, `/docs`, `/examples`, `/playground`, `/sponsors` |
| Course reader | `/courses/:slug`, `/courses/:slug/lessons/:lessonSlug` |
| Docs & tutorials | `/docs/:module`, `/docs/:module/:topic`, `/tutorials/:slug` |
| Auth | `/signin`, `/signup`, `/verify-email`, `/reset-password` |
| User | `/dashboard`, `/profile` |
| Author CMS | `/author`, `/author/courses/*`, `/author/tutorials/*`, `/author/examples/new` |
| Admin panel | `/admin`, `/admin/users`, `/admin/courses`, `/admin/docs`, `/admin/sponsors`, `/admin/authors` |

## RBAC

Three roles stored on `users.role`, enforced in server functions + TanStack Router `beforeLoad`:
- `user` — read content, track progress
- `author` — create/edit own courses, tutorials, examples
- `admin` — full access, manage all content + sponsors + users

## Key Features

- **Courses** — MDX lessons, sidebar progress, enrollment tracking, optional embedded playground per lesson
- **Live Playground** — OpenABAP WASM in sandboxed iframe, CodeMirror 6 editor, shareable links
- **Docs** — ABAP Basics + OOP at launch; HANA/AMDP + Business Modules as stubs
- **Examples** — 9 categories (basics, database, oop, amdp-hana, alv, enhancements, bapis, forms, fiori-rap), each with "Run in Playground" button
- **Sponsors** — self-managed, 4 tiers (bronze → platinum), no 3rd-party ad networks
- **SAP Disclaimer** — hardcoded in `<Footer />`, every page

## Implementation Phases

| Phase | Focus | Timeline |
|---|---|---|
| 0 | Scaffold — TanStack Start, shadcn, Drizzle, better-auth | Day 1 |
| 1 | Auth flow + landing page | Week 1 |
| 2 | Courses + lessons + author CMS | Week 2–3 |
| 3 | OpenABAP playground integration | Week 3–4 |
| 4 | Docs + examples | Week 4–5 |
| 5 | Admin panel + sponsor management | Week 5–6 |
| 6 | SEO, dark mode, mobile, Lighthouse | Launch |

## Deployment

Single SQLite file on a Docker volume. `FROM oven/bun:alpine`. One-click deploy to Railway / Render / Fly.io.

## Out of Scope (MVP)

Video hosting, payments/subscriptions, community forum, i18n.
