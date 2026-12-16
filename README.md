# GRACEFLOW
### Create. Flow. Grace.
**One App for Everything.**

GRACEFLOW is an AI-powered creative workspace being developed for Grace After Grace Ministries, with the ambition of serving creators everywhere.

## Milestone 1 — Working foundation
- Next.js 14 App Router, TypeScript and Tailwind CSS
- shadcn/ui component conventions
- Supabase Auth, Postgres and Storage
- Vercel hosting; mobile-first PWA foundation
- Real login, signup and protected dashboard
- Brand Kit: ministry name, logo storage reference, brand colours and master prompt
- AI Writing: one real caption-generation workflow, saved to Postgres
- Cloud Library: list saved projects and writing
- Free quota: 10 successful generations per user per day

**Definition of Done:** log in on a phone, create and save a Brand Kit, generate a caption, and retrieve it after refreshing.

## Locked technology decisions
| Layer | Decision |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Auth / database / storage | Supabase |
| Hosting | Vercel |
| AI boundary | `lib/ai.ts` |
| Delivery | Mobile-first PWA |

GitHub stores code, prompts and documentation only. User media belongs in Supabase Storage, never GitHub.

## Brand v1.0 — locked
Navy `#0A1A3A` · Gold `#D4AF37` · White `#FFFFFF` · Light Grey `#F2F2F2`.

## Repository guide
- [ARCHITECTURE.md](./ARCHITECTURE.md) — stack, application architecture and security.
- [ROADMAP.md](./ROADMAP.md) — staged product roadmap.
- [MVP-SCOPE.md](./MVP-SCOPE.md) — exact Milestone 1 scope and exclusions.
- [MASTER-PROMPTS.md](./MASTER-PROMPTS.md) — reusable AI prompts.
- [CAPCUT-FLOW.md](./CAPCUT-FLOW.md) — external CapCut hand-off workflow.
- [BRAND-GUIDE.md](./BRAND-GUIDE.md) — approved Brand v1.0.
- [supabase/schema.sql](./supabase/schema.sql) — initial database schema and RLS policies.

## How to Run Locally
### Requirements
- Node.js 20 LTS and npm
- A Supabase project
- An AI provider with an OpenAI-compatible chat-completions endpoint

### Setup
1. Clone: `git clone https://github.com/Menyatso/graceflow.git`
2. Enter folder: `cd graceflow`
3. Install: `npm install`
4. Copy `.env.example` to `.env.local` and fill in Supabase URL, anon key and server-side AI settings.
5. Run `supabase/schema.sql` in Supabase SQL Editor.
6. Start: `npm run dev`
7. Visit http://localhost:3000.

Never put service-role keys or AI secrets in `NEXT_PUBLIC_*` variables. Never commit `.env.local`.

## Vercel deployment
Import this GitHub repository into Vercel, set the environment variables in Project Settings → Environment Variables, deploy, then add the Vercel domain to Supabase Auth Site URL and redirect URLs.

See [ARCHITECTURE.md](./ARCHITECTURE.md) and [MVP-SCOPE.md](./MVP-SCOPE.md) for implementation details.

## Product honesty
Only features connected to real services and tested end-to-end may be described as working. Milestone 1 excludes image generation, AI video generation, CapCut integration, payments and an admin panel.
