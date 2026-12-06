# Flowbuddy — VS Code starter

A polished, responsive Next.js starter for the Flowbuddy voice-to-business-automation concept.

## Run locally

1. Install Node.js 20.9+.
2. Open this folder in VS Code.
3. In the terminal:

   ```bash
   npm install
   cp .env.example .env.local
   npm run dev
   ```

4. Open http://localhost:3000

## What's working in this starter

- Responsive desktop sidebar and mobile bottom navigation.
- Dashboard, automation list, templates, activity timeline, insights and settings.
- Browser speech recognition where supported (Chrome/Edge; microphone permission required).
- Typed command → workflow preview → explicit confirmation → automation appears in the list.
- Pause/resume/delete and edit-preview interactions.
- Demo data and clear demo-mode messaging.
- Zod-validated server API routes for workflow preview and save.
- Supabase schema with businesses, automations, customers, activity events and approvals.

## Important: demo vs production

This is a functional front-end/MVP scaffold, not a production-connected automation service yet. The demo parser is deterministic and intentionally conservative. It does **not** send WhatsApp messages, access Google Sheets, persist workflows across reloads, or run a background scheduler. The UI explicitly says so.

Before real customer use:
1. Add Supabase Auth and use per-user/business Row Level Security.
2. Persist approved workflows and activity events in Supabase.
3. Replace `app/api/workflows/preview/route.ts` parser with a server-side LLM call. Validate model output with Zod and reject ambiguous schedules, recipients or amounts.
4. Add a durable queue (e.g. Trigger.dev, Inngest, or a managed worker) for scheduled jobs. Do not rely on `setTimeout` or a Next.js request to run future jobs.
5. Add WhatsApp Cloud API/Twilio provider on the server. Store credentials in server environment variables. Verify provider delivery webhooks and record message IDs/status.
6. Add Google OAuth and Sheets API scopes only when needed.
7. Add idempotency keys, retries with backoff, rate limits, audit logs, consent/opt-out handling and a manual kill switch.
8. Require an approval record before customer-facing actions. Re-confirm if recipients, content or schedule change materially.

## Environment variables

See `.env.example`. Never commit `.env.local` or expose service-role/API credentials in browser code.

## API

- `GET /api/health` — reports whether optional integrations are configured.
- `POST /api/workflows/preview` — accepts `{ "command": "...", "language": "English" }`, returns a demo workflow preview only.
- `POST /api/workflows` — validates and accepts a workflow payload in demo mode.

## Reference images

Uploaded visual references are copied to `public/references/` for your design reference only. The app UI is built with real React components and CSS, not a flattened screenshot.
