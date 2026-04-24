# Setup Guide — GitHub, Supabase & Google Sign-In

Complete walkthrough to go from "just downloaded the zip" to "captains signing in with Google against a live database." Follow top to bottom the first time.

Rough time budget: **45–60 minutes** total, with most of that waiting for Supabase to provision.

---

## Part 1 — Push your code to GitHub (10 min)

### Why
Even if you're solo, GitHub is where your deployments, backups, and collaboration live. Do this step first because later steps reference the repo URL.

### Prerequisites
- A GitHub account (free tier is fine)
- Git installed: run `git --version` in Terminal. If missing: `brew install git`

### Steps

**1. Create an empty repo on GitHub**

Open https://github.com/new in your browser.
- Repository name: `pompey-pool` (or whatever you prefer)
- Visibility: **Private** — recommended, since seed data has email addresses later
- Do **NOT** tick "Initialize with README" / .gitignore / license — the project already has these
- Click **Create repository**

GitHub will show a page with setup commands. Keep that tab open — you'll need the URL.

**2. Initialise git locally and push**

In Terminal, from inside your `pompey-pool` folder:

```bash
cd ~/Downloads/pompey-pool   # or wherever you unzipped it

git init
git add .
git commit -m "Initial commit: Pompey Pool League scaffold"
git branch -M main

# Replace the URL below with YOUR repo URL from GitHub
git remote add origin https://github.com/YOUR-USERNAME/pompey-pool.git

git push -u origin main
```

If git asks for authentication, use a **personal access token** — not your password. To create one: https://github.com/settings/tokens → Generate new token (classic) → tick `repo` scope → copy the token and paste it as the password.

**3. Verify**

Refresh your GitHub repo page. You should see all the project files including `README.md`, `src/`, `supabase/`, etc. The CI workflow will automatically run on this first push — check the **Actions** tab. It'll build with mock data; this is a sanity check that the code compiles.

---

## Part 2 — Create your Supabase project (15 min, mostly waiting)

This will be your actual database that captains hit from their phones. We'll use the cloud version, not local, because multiple devices on match nights.

### Steps

**1. Sign up at Supabase**

Go to https://supabase.com and sign in (using GitHub is fastest).

**2. Create a new project**

Click **New project**.
- Name: `pompey-pool` (or whatever)
- Database password: generate a strong one and **save it in a password manager**. You can't recover it, only reset.
- Region: **West EU (London)** — closest to Portsmouth for lowest latency on match nights
- Pricing plan: **Free** is enough to start (500MB DB, 50k monthly active users, plenty for a local league)

Click **Create new project**. Go make a coffee — provisioning takes 2–3 minutes.

**3. Grab your API keys**

Once the dashboard is ready:
- Left sidebar → **Project Settings** (gear icon) → **API**
- Copy two values you'll need in a moment:
  - **Project URL** (looks like `https://abcdefg.supabase.co`)
  - **anon / public** key (long JWT starting `eyJ...`)

Keep this tab open.

**4. Apply the database schema**

The project includes three SQL migrations that set up tables, security policies, and the invite system. You need to run them in order.

**Option A — Supabase CLI (recommended, keeps you in sync long-term):**

```bash
# One-time install:
brew install supabase/tap/supabase

# Link your local folder to the cloud project:
supabase login
supabase link --project-ref YOUR-PROJECT-REF
# (project-ref is the "abcdefg" bit of your Project URL)

# Push all migrations:
supabase db push

# Seed with demo data (teams, players, fixtures):
supabase db execute -f supabase/seed.sql
```

**Option B — SQL Editor (faster if you just want to try it):**

In the Supabase dashboard:
- Left sidebar → **SQL Editor** → **New query**
- Open `supabase/migrations/001_initial_schema.sql` in your code editor, copy everything, paste into the SQL editor, click **Run**. Wait for "Success."
- Repeat for `002_rls_policies.sql`
- Repeat for `003_onboarding_and_invites.sql`
- Repeat for `supabase/seed.sql` (this populates demo teams, players, fixtures)

**5. Sanity check**

Left sidebar → **Table Editor**. You should see `teams`, `players`, `matches`, `pending_invites`, and a dozen others. Click `teams` — there should be 24 rows of demo data.

---

## Part 3 — Enable Google sign-in (15 min)

This is the fiddliest bit. Google requires you to register your app with their Cloud Console before they'll let users sign in to it.

### 3a. Create Google OAuth credentials

**1. Open Google Cloud Console**

Go to https://console.cloud.google.com and sign in.

**2. Create a project**

Top bar → project dropdown → **New Project**.
- Name: `Pompey Pool`
- Click **Create**, wait ~10 seconds, then select the project from the dropdown.

**3. Configure the OAuth consent screen**

Left sidebar → **APIs & Services** → **OAuth consent screen**.
- User type: **External** → **Create**
- App name: `Pompey Pool League`
- User support email: your email
- Developer contact: your email
- Click **Save and Continue** through the Scopes page (don't add any) and Test Users page
- On Summary → **Back to Dashboard**

While the app is in "Testing" mode, only accounts you add as test users can sign in. To go live for everyone:
- Click **Publish App** → **Confirm**. For a small league under 100 users you don't need Google's verification review — the unverified warning goes away after a week or so of usage, and in the meantime users just see a "Continue anyway" link.

**4. Create OAuth client credentials**

Left sidebar → **Credentials** → **Create Credentials** → **OAuth client ID**.
- Application type: **Web application**
- Name: `Pompey Pool Web`
- **Authorized JavaScript origins** — click Add URI and enter:
  - `http://localhost:5173`
  - (later, when you deploy, add your production URL too)
- **Authorized redirect URIs** — click Add URI and enter the Supabase callback URL. You'll find this in Supabase: **Authentication → Providers → Google → Callback URL (for OAuth)**. It looks like:
  - `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
- Click **Create**

A modal pops up with your **Client ID** and **Client Secret**. Copy both — you need them in the next step.

### 3b. Wire Google into Supabase

**1. Enable the provider**

In Supabase dashboard:
- Left sidebar → **Authentication** → **Providers** → **Google**
- Toggle **Enable sign in with Google** ON
- Paste your **Client ID** and **Client Secret** from the previous step
- Click **Save**

**2. Set the Site URL**

Still in Authentication:
- Click **URL Configuration**
- **Site URL**: `http://localhost:5173` (change this to your production URL once deployed)
- **Redirect URLs**: add `http://localhost:5173/**` (the `**` allows any path under localhost)
- Click **Save**

### 3c. Point your app at Supabase

Back in Terminal, in your project folder:

```bash
# If you haven't already:
cp .env.example .env.local

# Open .env.local in your editor
code .env.local    # or: open .env.local
```

Set these two lines (use the values from Supabase Project Settings → API):

```
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...your-long-anon-key...
```

Make sure `VITE_USE_MOCK_DATA` is either `false` or unset.

**Restart the dev server** — Vite only reads .env at startup:

```bash
# Press Ctrl+C in the terminal running `npm run dev`, then:
npm run dev
```

---

## Part 4 — Test the sign-in flow (5 min)

**1. Make yourself the admin**

You need to promote your Google account to admin so you can access the Invites screen. Do this in the Supabase SQL Editor:

```sql
-- First, sign in once so your row exists:
--   a. Open http://localhost:5173 in your browser
--   b. Click "Sign in" → "Continue with Google"
--   c. Complete the Google flow; you'll land back on the home page as a public user

-- Then in the Supabase SQL Editor, promote yourself:
update user_profiles
set role = 'admin'
where email = 'your-google-email@gmail.com';
```

Refresh the app — you should now see **Control Tower** in the sidebar.

**2. Invite your first captain**

- Click **Control Tower** → **Invites**
- Pick a team (say "Mermaid B"), enter an email you can sign in to Google with (maybe another personal Gmail, or ask a mate), select role "Captain", click Send
- Open an incognito window → http://localhost:5173 → Sign in → use that email
- You should be redirected through the onboarding wizard: confirm team → vice-captain invite → add players

**3. Test the vice-captain flow**

- In onboarding step 2, enter another email you control as vice-captain
- Finish the wizard
- Open another incognito window → sign in with that vice email
- You'll land on the simpler 1-step onboarding → "Looks good, finish" → captain dashboard

---

## How the Google + invite system works

Worth understanding the mechanics so it's not magic:

1. **Admin pre-registers a captain's email** via Invites. This creates a row in `pending_invites` with role `captain` and the team they'll manage.

2. **Captain signs in with Google** for the first time. Supabase creates an `auth.users` row with their verified email.

3. **A database trigger** (`handle_new_user`, defined in migration 003) checks `pending_invites` for a row with the same email. If it finds one, it creates the user's `user_profiles` row with the pre-set role and team. The invite is marked as used.

4. **The onboarding gate in the React app** checks `needsOnboarding` on every navigation. If the user is a captain/vice-captain with no `onboarded_at` timestamp, they're routed to `/onboarding`.

5. **During onboarding step 2**, the captain can invite their vice-captain by email — same mechanism, just another `pending_invites` row.

6. **When the vice-captain signs in**, the trigger finds their invite, gives them the `vice_captain` role bound to the same team. Vice-captains have all the same in-app permissions as captains (enforced in RLS via the updated `is_captain_of()` function).

Nobody else can claim a team. If a random person signs in with Google, they just become a `public` user and see the spectator home page — no onboarding, no write access anywhere.

---

## Common problems

**"Redirect URI mismatch" error from Google**
The redirect URI in your Google OAuth client must match the Supabase callback URL *exactly*, including `https://` and the full project ref. Recheck Google Cloud Console → Credentials → your OAuth client → Authorized redirect URIs.

**Signed in but still stuck on sign-in page**
Hard refresh (⌘⇧R). Supabase stores the session in localStorage and occasionally takes a beat. If it persists, check the browser console for CORS or network errors — usually means your Site URL in Supabase Auth settings is wrong.

**"This app isn't verified" warning from Google**
Expected while your OAuth app is new. Click **Advanced** → **Go to Pompey Pool (unsafe)** to continue. The warning goes away once you've had enough sign-ins, or you can submit for verification later.

**Captain signs in but doesn't see onboarding**
Check the Supabase table editor:
- `pending_invites` — is there an unused row with their exact email (case-insensitive)?
- `user_profiles` — after sign-in, their row should have `role = captain` and a `team_id`. If it's `public`, the trigger didn't find the invite. Usually an email typo.

**"Invites" screen shows "Not authorised"**
You haven't promoted yourself to admin yet. Rerun the SQL in Part 4 Step 1.

**Migration fails with "type user_role already exists"**
You ran migration 003 but not 001/002 first, or you ran them out of order. In the SQL editor: `drop type user_role cascade;` then re-run from 001. (This wipes the database — only do it on fresh projects.)

---

## Next steps

Once sign-in and onboarding work end-to-end:

1. **Add the remaining teams** — right now the seed data has 24 teams with no captain assigned. Admin can invite a captain for each.
2. **Deploy to the web** — Vercel or Netlify both deploy a Vite app in under 5 minutes. Add your production URL to both Google's Authorized Origins and Supabase's Site URL when you do.
3. **Wire the scorecard submit path** — the current Captain → Scorecard screen has a TODO marker. Hooking it into Supabase writes is the next-biggest unlock.

Any step give you trouble, paste the error and I'll help you through it.
