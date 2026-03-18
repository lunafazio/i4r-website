# Sanity Setup & Migration Guide

> **First time setup?** Follow Option A regardless of whether you're using an existing or new project. The data migration step is always required — the schemas get created automatically when Studio loads, but the actual content (posts, papers, events, etc.) must be pushed manually.

---

## Option A — Use your existing Sanity project

### Step 1: Add your credentials

Go to [manage.sanity.io](https://manage.sanity.io), open your project, and copy your **Project ID** from the API tab.

Open `.env.local` at the root of this repo and fill in:
```
NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
NEXT_PUBLIC_SANITY_DATASET=production
```

### Step 2: Get a write token

In [manage.sanity.io](https://manage.sanity.io):
1. Open your project → **API** tab → **Tokens**
2. Click **Add API token**
3. Name it "Migration" and set permissions to **Editor**
4. Copy the token — you'll only see it once

Add it to `.env.local`:
```
SANITY_API_TOKEN=your-write-token-here
```

### Step 3: Run the migration script

This pushes all content (blog posts, papers, events, team members, fellows) into Sanity:

```bash
bun scripts/migrate-to-sanity.ts
```

It's safe to run multiple times — it won't create duplicates.

### Step 4: Verify

Run `bun dev` and go to `/studio`. You should see all content types populated with data.

### Step 5: Clean up

- Remove `SANITY_API_TOKEN` from `.env.local` (or delete the migration token in manage.sanity.io)
- Once everything looks correct, you can delete the old static data files:
  - `src/data/blog-posts.ts`
  - `src/data/papers.ts`
  - `src/data/events.ts`
  - `src/data/team.ts`

---

## Option B — Move to a new/different Sanity account

Same steps as above, except before Step 1:

1. Go to [sanity.io/manage](https://sanity.io/manage) and sign in to the target account
2. Create a new project (e.g. "I4R Website"), keep dataset as `production`
3. Then follow all of Option A using the new project's credentials

---

## Optional: Webhook revalidation (live content updates)

By default the site re-fetches content every 60 seconds. To make edits appear instantly after saving in Studio:

1. Pick a random secret string (e.g. from [1password.com/password-generator](https://1password.com/password-generator))
2. Add it to `.env.local`:
   ```
   SANITY_REVALIDATE_SECRET=your-random-secret
   ```
3. In [manage.sanity.io](https://manage.sanity.io) → your project → **API** → **Webhooks**, create a webhook:
   - URL: `https://your-site.com/api/revalidate`
   - HTTP method: `POST`
   - Add a header: `x-sanity-secret` = your secret from step 2
   - Trigger on: Create, Update, Delete
