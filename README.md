# Shortlist — run your placement season

A pipeline tracker for campus placement season. Every company you apply to, the
stage it is in, the next thing that has to happen and the date it is due — in one
workspace instead of a spreadsheet, a notes app and three group chats.

Built for the **JioCoder Hackathon, January 2027**.

![Shortlist pipeline board](docs/preview.png)

## The problem

A final-year student runs a placement season like a project without a project
manager. Twenty applications go out in a month. Each one moves through its own
stages on its own timeline: an online assessment that expires in 24 hours, a
take-home due on a Sunday, an HR round that needs a portfolio link, an offer
letter that lapses in seven days. The information lives in email threads,
WhatsApp forwards and memory, and the cost of missing one date is a lost offer.

Generic to-do apps do not fit, because a placement season is not a list of tasks.
It is a **pipeline**: applications move through stages, each stage has its own
next action, and the whole season has to be readable at a glance.

## What it does

- **Pipeline board** — five stages (Applied, Shortlisted, Interview, Offer,
  Rejected). Drag a card between columns, or change the stage from the detail
  panel. Every move saves immediately.
- **Next step per application** — not just a stage, but the concrete next thing
  and the date it is due, surfaced on the card and colour-coded by urgency.
- **Deadlines** — the same data as an agenda grouped into Overdue, Today, Next 7
  days, Later. This is the screen you open in the morning.
- **Interview rounds** — each application keeps its own round log (screening,
  DSA, take-home, HR, founder) with date, mode and outcome, so you can see how
  far you actually got.
- **Insights** — funnel by stage, response rate, offers, this week's load, and a
  needs-attention list.
- **Filter and sort** — search across company, role, location and source; filter
  by internship/full-time; filter to only what needs attention; sort by deadline,
  recency, company or role.
- **Workspace per visitor** — the public demo seeds a fictional season for each
  new browser session, so judges can add, move and delete without touching
  anyone else's data. "Reset sample data" restores the seed.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) + React 19 + TypeScript | Server rendering, server actions, one deploy target |
| Data | Supabase (Postgres) via `@supabase/supabase-js` | Real relational data, row-level security, free tier |
| Mutations | Next.js server actions | No hand-written API layer, no client keys |
| Styling | Hand-written CSS with a token system | Full control of type, spacing and density |
| Deploy | Vercel | Preview and production URLs from the repo |

## How it works

```
Browser ──▶ app/page.tsx (server component)
              │  reads the session cookie, seeds the workspace if it is empty
              ▼
           components/AppShell.tsx (client)  ──▶ server actions in app/actions.ts
              │                                        │
              │  optimistic UI                         ▼
              └──────────────────────────────▶  lib/store.ts
                                                   ├─ SupabaseStore (production)
                                                   └─ FileStore (local dev, .data/)
```

- **Sessions.** `middleware.ts` mints a session id on the first request and
  passes it downstream as a request header plus an http-only cookie. Every row
  carries that `session_id`; every query filters on it.
- **Security.** Row-level security is enabled on both tables with no policies,
  so the public anon key can read nothing. All reads and writes happen in server
  actions using the service role key, which never reaches the browser. Nothing in
  the client bundle can touch another visitor's rows.
- **Store abstraction.** `lib/store.ts` defines one `Store` interface with two
  implementations. If `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set it
  uses Supabase; otherwise it falls back to a JSON file in `.data/` so the app
  runs with zero setup.
- **Seeding.** `lib/seed.ts` holds a full fictional season. Dates are generated
  relative to the day the workspace is created, so the demo always looks live
  instead of showing stale 2025 deadlines.
- **Optimistic updates.** Stage moves, field edits and round changes apply to
  local state first, then reconcile with the server response and roll back on
  failure, so the board feels instant without lying about what was saved.

### Data model

`applications` — company, role, location, work mode, employment type, stage,
source, applied date, next action + due date, posting link, compensation, notes.

`interview_rounds` — name, scheduled time, mode, status (`scheduled`, `cleared`,
`rejected`, `pending`), notes, cascading delete with its application.

Both are keyed by `session_id`. See [`supabase/schema.sql`](supabase/schema.sql).

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3000
```

Without environment variables it runs on the local file store. To use Supabase:

```bash
cp .env.example .env.local
# fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
```

Then run `supabase/schema.sql` in the Supabase SQL editor. The script creates a
dedicated `shortlist` schema so the tables never collide with anything else in the
same project; set `SUPABASE_SCHEMA=shortlist` to match. Leave it unset if you move
the tables to `public` instead.

## Design notes

Warm paper canvas, ink typography, a serif display face for headings and numbers,
and exactly one signal colour per pipeline stage. Cards are dense but readable at
a glance; every deadline is a chip whose colour is the only thing that changes
with urgency. The board is drag-and-drop on desktop and a snap-scrolling column
carousel on mobile, where the rail becomes a bottom tab bar.

Keyboard: `/` focuses search, `n` opens a new application, `Esc` closes panels.
Motion respects `prefers-reduced-motion`.

## Sample data

Every company, person and date in `lib/seed.ts` is fictional. No real
applications, employers, contacts or personal documents are in this repository or
in the public demo.

## Licence

MIT.
