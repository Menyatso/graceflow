# GRACEFLOW — ARCHITECTURE
**Founder-approved technical baseline | Milestone 1**

## Stack (locked)
- Next.js 14 using the App Router
- TypeScript
- Tailwind CSS; shadcn/ui component conventions
- Supabase Auth, Postgres and Storage
- Vercel hosting
- PWA-ready, mobile-first responsive UI
- A single application AI boundary at `lib/ai.ts`

## System boundaries
- Browser: renders the interface and calls authenticated application routes.
- Next.js server: validates sessions, enforces ownership and quotas, calls AI provider.
- Supabase Auth: identity and session management.
- Supabase Postgres: user-owned brand kits, projects, generated documents and usage events.
- Supabase Storage: user-uploaded logos and media. Never store user media in Git.
- AI provider: called only from the server through `lib/ai.ts`; secrets stay server-side.
- GitHub: source code, prompts and documentation only.
- Vercel: build and hosting.

## Initial routes
- `/` — public landing / redirect based on session.
- `/login`, `/signup` — Supabase authentication.
- `/dashboard` — protected workspace overview.
- `/brand-kit` — create and edit ministry identity settings.
- `/writer` — caption generation and saved writing.
- `/library` — saved projects and writing records.

## Initial data model
- `profiles`: one profile per authenticated user.
- `brand_kits`: owner, ministry name, logo storage path, colour tokens, master prompt.
- `projects`: owner, title, type, status and timestamps.
- `documents`: owner, optional project, title, content, content type.
- `generation_usage`: owner, generation type and timestamp for daily quota enforcement.

All user-owned tables must enable Row Level Security (RLS). Policies must scope reads and writes to `auth.uid()`. Never trust a user ID supplied by the browser.

## Storage
Create a private bucket named `user-media`. Store only storage object paths in Postgres. Use authenticated Storage policies so users can access only their own objects. Validate MIME type and file size in upload handlers.

## Authentication
Use Supabase Auth email/password for the first milestone. Protected server routes must verify the authenticated user. Configure the Supabase Site URL and redirect allow-list for localhost and the deployed Vercel domain.

## AI abstraction
`lib/ai.ts` is the sole provider boundary. It must:
- accept a typed generation request;
- call the selected provider from the server only;
- enforce a timeout and return typed errors;
- never expose provider credentials;
- keep provider-specific code out of page components.

Provider choice and model name are configuration decisions. Do not silently hard-code a vendor or claim generation works until valid credentials and an end-to-end test exist.

## Quotas
Free tier: 10 successful generations per user per calendar day (UTC baseline unless a product setting later defines another timezone). Enforce server-side using Postgres, not a client counter. Avoid charging quota for validation failures or provider failures.

## PWA and accessibility
Start with responsive layouts, viewport metadata, touch-friendly controls and a web app manifest. Add service-worker/offline caching only after authentication and data freshness behaviour are verified. Respect reduced-motion preferences and maintain accessible contrast.

## Security baseline
- Secrets only in server environment variables.
- RLS on every user-owned table.
- Verify session and ownership on every mutation.
- Validate input server-side.
- Rate-limit generation endpoints and enforce daily quotas atomically.
- Keep private media buckets private.
- Provide account/data deletion planning before public launch.
