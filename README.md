# GRACEFLOW
### Create. Flow. Grace.
**One App for Everything.**

GRACEFLOW is an AI-powered creative workspace being developed for Grace After Grace Ministries.

## Milestone 1
- Next.js 14 App Router, TypeScript and Tailwind CSS
- Supabase Auth, Postgres and private Storage
- Protected dashboard, Brand Kit, AI Writer and Cloud Library
- Server-side AI generation through `lib/ai.ts`
- Free allowance: 10 caption generations per user per day

## Locked stack and brand
Next.js 14 · Tailwind CSS + shadcn/ui conventions · Supabase · Vercel · mobile-first PWA.
Navy `#0A1A3A` · Gold `#D4AF37` · White `#FFFFFF` · Light Grey `#F2F2F2`.

GitHub stores code and documentation only. User media belongs in Supabase Storage.

## How to Run Locally
### Requirements
- Node.js 20 LTS and npm
- A Supabase project
- An OpenAI-compatible chat-completions AI endpoint and API key

### Setup
1. Clone the repository: `git clone https://github.com/Menyatso/graceflow.git`
2. Enter the project: `cd graceflow`
3. Install dependencies: `npm install`
4. Copy `.env.example` to `.env.local`.
5. Set these values in `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `AI_API_URL`
   - `AI_API_KEY`
   - `AI_MODEL`
6. Run the SQL in `supabase/schema.sql` in the Supabase SQL Editor.
7. Confirm the private Storage bucket `user-media` exists. The schema creates it; if absent, create a private bucket with that exact name.
8. Start the development server: `npm run dev`
9. Open http://localhost:3000.

Never expose service-role keys or AI credentials in `NEXT_PUBLIC_*` variables. Never commit `.env.local`.

## Verification
`npm run typecheck` and `npm run build` are the local verification commands. GitHub Actions runs both after dependency installation.

## Deployment
Import the GitHub repository into Vercel, configure all environment variables in Vercel Project Settings, deploy, then configure Supabase Auth Site URL and redirect URLs for the deployed domain.

## Product honesty
Only capabilities connected to real services and verified end-to-end are described as working. Milestone 1 does not include image generation, AI video generation, CapCut integration, payments or an admin panel.
