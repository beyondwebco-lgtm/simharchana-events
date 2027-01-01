# Simharchana Events — Convex Setup & Deployment Guide

## Project Endpoints

- **Website:** `https://simharchanaevents.com`
- **Convex Cloud URL:** `https://bright-snake-278.convex.cloud`
- **Convex HTTP Actions URL:** `https://bright-snake-278.convex.site`
- **Default Authorised Admin Email:** `simharchanaevents@gmail.com`
- **Admin Portal Route:** `/admin`

---

## 1. Environment Variables

### Frontend (`.env.local` locally, Cloudflare Pages / host env vars in production)

```env
NEXT_PUBLIC_CONVEX_URL=https://bright-snake-278.convex.cloud
```

*(Safe to expose to the browser. Never commit `.env.local` or secrets.)*

### Convex Backend Environment Variables (set via `npx convex env set` or Convex Dashboard)

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `CONVEX_SITE_URL` | Yes | Set automatically by Convex (`https://bright-snake-278.convex.site`), used by `convex/auth.config.ts`. |
| `ADMIN_EMAIL` | Optional | Authorised administrator email (defaults to `simharchanaevents@gmail.com`). |
| `AUTH_RESEND_KEY` | Optional | Required only if enabling email password recovery via Resend. |

Convex Auth also requires signing keys (`JWT_PRIVATE_KEY`, `JWKS`) on the deployment. Run:

```sh
npx @convex-dev/auth
```

after logging in with the Convex CLI to generate and set those keys safely on your deployment.

---

## 2. Connect the Convex CLI & Deploy Functions

```sh
# 1. Authenticate with Convex in your own terminal
npx convex login

# 2. Link this repo to the existing deployment (bright-snake-278)
npx convex dev --configure=existing

# 3. Set up Convex Auth JWT keys on the deployment
npx @convex-dev/auth

# 4. Optionally set the admin email explicitly
npx convex env set ADMIN_EMAIL simharchanaevents@gmail.com

# 5. Deploy backend schema & functions to production
npx convex deploy

# 6. ONE-TIME: Create the admin account privately (choose a strong 10+ char password)
npx convex run adminSetup:createInitialAdmin '{"password":"YOUR_STRONG_PASSWORD"}'
```

> **Note:** Running `npx convex dev` or `npx convex codegen` will automatically overwrite the initial `convex/_generated/` stubs with full live-generated TypeScript types.

---

## 3. First-Time Admin Account Setup (CLI-Only)

Public browser registration is **strictly disabled**. Nobody can claim the admin account from `/admin` merely by knowing `simharchanaevents@gmail.com`.

After deploying Convex (`npx convex deploy`), create the single admin account privately using the authenticated Convex CLI:

```sh
npx convex run adminSetup:createInitialAdmin '{"password":"YOUR_STRONG_PASSWORD"}'
```

- Requires authenticated Convex deployment access (`internalAction`).
- Enforces a minimum 10-character password.
- Automatically refuses to run again once the admin account exists.
- No passwords are hard-coded or committed anywhere in this repository.

### Password Recovery / Reset

Email password reset is **not enabled yet** (no email delivery provider is connected). To reset the admin password securely without email recovery:
1. Open the Convex Dashboard → Data → `authAccounts` table and delete the account row for `simharchanaevents@gmail.com` (and its matching `users` row).
2. Re-run `npx convex run adminSetup:createInitialAdmin '{"password":"NEW_STRONG_PASSWORD"}'`.

### Changing the Admin Email Later

```sh
npx convex env set ADMIN_EMAIL new-owner@example.com
```

Then remove the previous user document in the Convex Dashboard (`users` and `authAccounts` tables) and re-run `adminSetup:createInitialAdmin`. All categories, events, and stored images remain untouched.

---

## 4. Image & PDF Optimisation Pipeline

All processing runs in the browser (`src/lib/mediaProcessor.ts`) before uploading to Convex storage:

- **Supported Formats:** JPG / JPEG, PNG, WebP, and PDF (validated using file magic bytes, not just file extension).
- **Images (JPG/PNG/WebP):** Orientation corrected (`from-image`), resized to max **2000 px** long edge preserving aspect ratio and transparency, converted to **WebP (82% quality)**.
- **PDFs:** Page count inspected first; admin confirms conversion. Each page renders to a separate **WebP** image in original order (limits: **25 MB**, **20 pages** per upload, encrypted/corrupt PDFs show clear errors). Original PDFs are **not** stored.
- **Adjusting Settings:** Edit `MEDIA_CONFIG` in `src/lib/mediaProcessor.ts`.

---

## 5. Storage, Privacy & Cleanup

- Convex File Storage URLs returned by `ctx.storage.getUrl()` are unguessable direct links — anyone possessing a direct link can open that file.
- Public queries (`categories.listVisible`, `events.listPublished`, `events.getPublishedBySlug`) **never** return draft events, hidden categories, or draft image URLs.
- When an event is deleted, a category cover is replaced, or a photo is removed, `convex/lib/storageCleanup.ts` deletes the storage blob **only if** it is no longer referenced by any category or other event.
- Monitor file storage and bandwidth usage inside the Convex Dashboard.

---

## 6. Local Development & Build

```sh
npm install
npm run dev      # Local frontend dev server
npm run build    # Static export build into out/
npm run lint     # ESLint checks
```

> **Legacy Prototype Files:** `src/data/demoEvents.ts`, `src/lib/eventsRepository.ts`, `src/lib/imageStore.ts`, `src/hooks/useEventsData.ts`, and `src/components/admin/AdminSettings.tsx` remain in the repo only for reference and are no longer imported by the live app. Existing browser demo data is **not** automatically imported into Convex.
