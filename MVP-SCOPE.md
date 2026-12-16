# GRACEFLOW — MILESTONE 1 MVP SCOPE
**Approved by founder | Locked**

## Goal
A working, deployable foundation the founder can test on an Android phone. No fake buttons or simulated success states.

## Deliverables
1. Next.js 14 App Router + Tailwind + Supabase project deployed on Vercel.
2. Working `/login`, `/signup` and protected `/dashboard` using real Supabase Auth.
3. Brand Kit page that saves and retrieves ministry name, logo reference/storage path, brand colours and master prompt.
4. AI Writing workspace: one real prompt produces one real caption through the server-side AI adapter and saves it to Postgres.
5. Cloud Library lists saved projects and writing records.
6. README includes “How to Run Locally”.
7. Free tier quota: 10 successful generations per user per day, enforced server-side.

## Definition of Done
On a phone, the founder can:
- sign up and log in;
- reach the protected dashboard;
- create and save a Brand Kit;
- generate a real caption using a configured AI provider;
- see the caption in the Library after refreshing.

## WILL NOT BUILD in Milestone 1
- No image generation.
- No AI video generation.
- No slideshow/video rendering.
- No CapCut integration.
- No payments or subscriptions.
- No admin panel.
- No social publishing or scheduling.
- No multi-user collaboration.
- No fake buttons or placeholder success flows.

## Decisions for later milestones
- Video v1 is a slideshow / motion video: one real approved image plus code-based opacity/size animation across frames. Do not regenerate a face 20 times.
- Real AI video generation is Premium / Coming Soon until a real provider is integrated and tested.
- Face media workflow must require explicit consent: “I have permission to use this face”.
- Export formats: WhatsApp Status 9:16, WhatsApp Group 1:1, Facebook 16:9.
- These later-stage requirements do not add video or image generation to Milestone 1.

## Acceptance checks
- Authentication persists across refresh and protects dashboard routes.
- Brand Kit data is private to its owner and persists after refresh.
- Caption generation calls a real configured provider from the server.
- Saved caption persists and appears in Library after refresh.
- Daily quota cannot be bypassed by changing browser state.
- No user media is committed to GitHub.
- No secrets are exposed in browser bundles.
