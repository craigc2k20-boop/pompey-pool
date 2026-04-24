# Pompey Pool League

Production scaffold for the Portsmouth Pool League platform.
Built from the V14/V15 Master Blueprint: mobile-first PWA for pub pool match nights, with a public overview, captain scorecard, and admin control tower.

**Stack:** Vite + React · React Router · Tailwind · Supabase (Postgres + Auth + Realtime)

---

## What's in this scaffold

- ✅ **Public pages fully working** — Overview (home), Divisions, Fixtures, Results, Players, Competitions, Venues, Archive, Rules
- ✅ **Complete Supabase schema** — 16 tables covering the full V14/V15 data model, with views for standings/leaders and RLS policies for Captain and Admin roles
- ✅ **Seed data** — one full winter season (5 divisions, 36 teams, ~200 players, sample fixtures and frames) so the app is populated on first run
- ✅ **Auth flow** — Magic Link sign-in with role detection (captain / admin / public)
- ✅ **Realtime hooks** — `useLiveMatches` subscribes to the `frames` table for the public live ticker
- ✅ **Mobile-first layout** — burger drawer below 1024px, fixed sidebar above, sticky Report Results button on mobile
- 🚧 **Captain screens** — dashboard + scorecard stub wired to the schema (6+3 phased flow UI in place, submission logic marked TODO)
- 🚧 **Admin screens** — dashboard + fixture generator stubs (Round Robin algorithm sketched in `supabase/functions/generate-fixtures/`)
- 🚧 **Stripe payments, push notifications, season seal** — stubbed with clear TODO markers

> Everything public-facing works end-to-end. Captain and Admin screens render correctly and the data flows are wired — the match-night write path and fixture-generation algorithm are the two biggest remaining implementation gaps.

---

## Prerequisites (Mac)

```bash
# 1. Node 18 or newer — check with:
node --version

# If you need to install / upgrade Node, easiest path:
brew install node

# 2. (Optional, for local Supabase) Docker Desktop
#    Download from https://www.docker.com/products/docker-desktop

# 3. (Optional, for local Supabase) Supabase CLI
brew install supabase/tap/supabase
```

---

## Quick start — app only (no database yet)

The app ships with mock data and runs without Supabase configured. Good for first look.

```bash
cd pompey-pool
npm install
cp .env.example .env.local
# Leave the Supabase env blank OR set VITE_USE_MOCK_DATA=true
npm run dev
```

Open http://localhost:5173 — you'll see the home screen populated with demo data.

---

## Setup path A — Local Supabase (development)

Best for solo development on your Mac. Database runs in Docker, only reachable from your machine.

```bash
# 1. Start Docker Desktop (make sure the whale icon is happy)

# 2. From inside the pompey-pool folder:
supabase init    # only needed the very first time
supabase start   # spins up postgres, studio, auth, etc.

# This prints a block of URLs and keys. You want the API URL and anon key:
#   API URL: http://127.0.0.1:54321
#   anon key: eyJhbGciOi... (long JWT)
#   Studio: http://127.0.0.1:54323  <- open this to browse the database in a UI

# 3. Apply migrations + seed data:
supabase db reset
# This runs every file in supabase/migrations/ in order, then seed.sql

# 4. Copy the env template and paste the local keys:
cp .env.example .env.local
# Edit .env.local and set:
#   VITE_SUPABASE_URL=http://127.0.0.1:54321
#   VITE_SUPABASE_ANON_KEY=<anon key from step 2>

# 5. Run the app:
npm install
npm run dev
```

Open http://localhost:5173 — now the app is reading from your local Postgres.

**To stop everything:**
```bash
supabase stop
```

**Things worth knowing about local Supabase:**
- The database is reset every time you run `supabase db reset`. Your seed data comes back.
- Studio at http://127.0.0.1:54323 is a full database UI — use it to poke at rows, test queries, watch realtime.
- Magic Link emails don't actually send in local mode. They land in Inbucket at http://127.0.0.1:54324 — grab the link from there.
- This setup is localhost-only. Other devices on your network / the internet cannot reach it.

---

## Setup path B — Cloud Supabase (production / match night)

This is what you want for real match nights — captains from multiple pubs need to hit the same database over the internet.

```bash
# 1. Create a free Supabase project at https://supabase.com
#    Pick the region closest to Portsmouth (London / eu-west-2).
#    Wait ~2 minutes for it to provision.

# 2. In the Supabase dashboard:
#    - Go to Project Settings > API
#    - Copy the Project URL and the anon public key

# 3. Apply the schema:
#    Option A (CLI — recommended):
supabase link --project-ref <your-project-ref>
supabase db push

#    Option B (manual):
#    Open the SQL editor in the dashboard, paste the contents of
#    supabase/migrations/*.sql in order, then supabase/seed.sql last.

# 4. Configure Auth:
#    - In Authentication > Providers, enable Email (Magic Link is on by default)
#    - Under Email Templates, optionally customize the magic link email
#    - Under URL Configuration, set Site URL to:
#        http://localhost:5173  (for dev)
#        https://your-deployed-url  (for production)

# 5. Point the app at the cloud project:
cp .env.example .env.local
# In .env.local:
#   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
#   VITE_SUPABASE_ANON_KEY=<cloud anon key>

# 6. Run the app:
npm install
npm run dev
```

**Promoting users to Captain or Admin:**
Auth users start as `public`. To assign a role, open the SQL editor in Supabase Studio and run:
```sql
-- Make a user the captain of Mermaid B
update public.user_profiles
set role = 'captain', team_id = (select id from teams where name = 'Mermaid B')
where email = 'captain@example.com';

-- Make a user an admin
update public.user_profiles set role = 'admin' where email = 'admin@example.com';
```

---

## Project layout

```
pompey-pool/
├── index.html                          Entry point, loads Google Fonts
├── package.json                        Dependencies + dev scripts
├── vite.config.js
├── tailwind.config.js
├── .env.example                        Copy to .env.local
│
├── public/
│   ├── favicon.svg
│   └── manifest.webmanifest            PWA manifest (Install on Home Screen)
│
├── supabase/
│   ├── config.toml                     Local Supabase config
│   ├── seed.sql                        Demo data: teams, players, fixtures
│   ├── migrations/
│   │   ├── 001_initial_schema.sql      All 16 tables + indexes + views
│   │   └── 002_rls_policies.sql        Row Level Security for Captain + Admin
│   └── functions/                      Edge Functions (TypeScript)
│       ├── generate-fixtures/          Round Robin with venue clash detection
│       └── seal-season/                End-of-season archive
│
├── src/
│   ├── main.jsx                        React entry
│   ├── App.jsx                         Router + protected routes
│   ├── index.css                       Tailwind base + custom utilities
│   │
│   ├── lib/
│   │   ├── supabase.js                 Client initialization
│   │   ├── auth.js                     Sign in / sign out / role helpers
│   │   ├── formatters.js               Dates, team names, etc.
│   │   └── mockData.js                 Demo data used when Supabase is offline
│   │
│   ├── hooks/
│   │   ├── useAuth.js                  Current user + role
│   │   ├── useStandings.js             Sorted league table for a division
│   │   ├── useLiveMatches.js           Realtime frame updates
│   │   ├── useFixtures.js              Upcoming fixtures for next N days
│   │   └── usePlayerLeaders.js         Top singles players
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   └── AppShell.jsx            Sidebar + main layout (burger on mobile)
│   │   └── ui/
│   │       ├── FormPill.jsx            W / L / dash pills
│   │       ├── FramePip.jsx            Live-ticker frame bar
│   │       ├── CupTag.jsx              Super Cup / Plate / Shield tags
│   │       ├── StatCard.jsx            Top-of-page stat cards
│   │       ├── RequireAuth.jsx         Route guard by role
│   │       └── EmptyState.jsx
│   │
│   └── screens/
│       ├── public/                     Open to everyone
│       │   ├── Overview.jsx            ✅ Home screen (standings, live, fixtures, leaders)
│       │   ├── Divisions.jsx           ✅ Tier-by-tier breakdowns
│       │   ├── Fixtures.jsx            ✅ Upcoming + postponed
│       │   ├── Results.jsx             ✅ Recent sealed matches
│       │   ├── Players.jsx             ✅ Career stats search
│       │   ├── Competitions.jsx        ✅ Cups and Individuals hub
│       │   ├── Venues.jsx              ✅ Pub directory
│       │   ├── Archive.jsx             ✅ Historical vault
│       │   └── Rules.jsx               ✅ Constitution + house rules
│       ├── auth/
│       │   └── SignIn.jsx              ✅ Magic Link
│       ├── captain/                    Captain role only
│       │   ├── CaptainDashboard.jsx    🚧 Dashboard with quick actions
│       │   ├── Scorecard.jsx           🚧 6+3 phased scorecard UI (submit TODO)
│       │   └── Roster.jsx              🚧 Player list management
│       └── admin/                      Admin role only
│           ├── AdminDashboard.jsx      🚧 God-mode overview
│           ├── FixtureGenerator.jsx    🚧 Round Robin + clash detection
│           └── Treasury.jsx            🚧 Financial ledger
│
└── .github/
    └── workflows/
        └── ci.yml                      Build check on every push
```

---

## Running the Supabase-backed features

Once the schema is applied and you're signed in:

- **Public pages** read from views (`standings_view`, `player_leaders_view`) — no write access needed.
- **Captain role** can update rows in `matches`, `frames`, `match_lineups`, and `players` scoped to their own team, per RLS policies in `002_rls_policies.sql`.
- **Admin role** bypasses RLS (implemented via the `is_admin()` function checked in every policy).
- **Live ticker** uses `supabase.channel()` to subscribe to the `frames` table — any insert/update broadcasts to all connected clients.

---

## Next implementation milestones

In rough priority order if you want to keep building:

1. **Captain scorecard submit path** — wire `Scorecard.jsx` to insert `frames` rows via Supabase, enforce 6+3 phasing server-side via a trigger
2. **Fixture generator** — finish the Round Robin algorithm in `supabase/functions/generate-fixtures/index.ts`, call it from `AdminDashboard`
3. **Blind lineup encryption** — store lineups with a time-gated reveal (RLS policy already drafted, needs the reveal trigger)
4. **Stripe payments** — add checkout for team fees + fines; webhook updates `payments` table
5. **Push notifications** — either in-app only (per your brief) via a `notifications` table poll, or OneSignal/Firebase if you later want device push
6. **Season seal** — edge function that clones current data into an `archive` schema and resets for a new season

---

## Common issues on Mac

**`supabase start` hangs or errors:** Make sure Docker Desktop is running first.

**Port 54321 already in use:** Another Supabase instance is running. `supabase stop --project-id <id>` or just `docker ps` to find it.

**`npm install` fails on M1/M2:** If you get architecture errors, delete `node_modules` and `package-lock.json`, then try again. Some native deps need rebuilding.

**Magic Link email never arrives (local):** They go to Inbucket at http://127.0.0.1:54324, not real email.

**Changes to `.env.local` aren't picked up:** Vite reads env at startup. Restart `npm run dev` after editing.
