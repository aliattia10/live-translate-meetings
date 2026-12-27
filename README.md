# BRAND_NAME

Browser meeting rooms with per-person spoken and caption languages. Rename the product in `packages/brand/src/index.ts`.

This repo ships the hosted meeting room, plus two ways to follow a Zoom or Google Meet call: listen beside the call, and a visible bot. Transcript export, translated voice, and Stripe come next.

## Folder structure

```
apps/web                      Next.js app
packages/brand                Product name, languages, planned pricing
services/translator-worker    Reserved for Slice 3
supabase/migrations           Postgres schema + RLS
```

## Accounts and env vars

Create free-tier accounts:

1. [Supabase](https://supabase.com) — Auth + Postgres
2. [LiveKit Cloud](https://cloud.livekit.io) — Build plan
3. GitHub Pages for the public site, or Vercel / Cloudflare Pages when the server routes are required
4. Later: Groq, Deepgram, OpenAI, Stripe

Copy `.env.example` to `apps/web/.env.local` and fill:

| Variable | Needed for |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Magic-link redirects |
| `NEXT_PUBLIC_SUPABASE_URL` | Auth and database |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser + server Supabase client |
| `SUPABASE_SERVICE_ROLE_KEY` | Guest participant rows and room status |
| `LIVEKIT_URL` | `wss://…livekit.cloud` |
| `LIVEKIT_API_KEY` | Token minting |
| `LIVEKIT_API_SECRET` | Token minting |
| `GROQ_API_KEY` | Bot caption translation |
| `GLADIA_API_KEY` | Optional spoken listen translation. Empty uses the free browser translator |
| `GLADIA_VOICE_ID` | Stored Gladia voice for languages with no default spoken voice, including Spanish |
| `GLADIA_API_URL` | Gladia region URL. Defaults to `https://eu.api.gladia.io` |
| `MEETSTREAM_API_KEY` | Send a visible bot into Zoom or Google Meet |
| `MEETSTREAM_WEBHOOK_SECRET` | Check live caption posts from the bot |
| `DEEPGRAM_API_KEY` / `OPENAI_API_KEY` | Later provider swaps |
| `STRIPE_*` | Slice 6 |
| `ADMIN_EMAILS` | Slice 6 |

In Supabase:

1. Run `supabase/migrations/20261227120000_init.sql` in the SQL editor.
2. Authentication → URL configuration: Site URL `http://localhost:3000`, redirect `http://localhost:3000/auth/callback`.
3. Enable Google provider if you want the Google button. Add the Google client ID/secret in the Supabase dashboard, not in this repo.

If the Data API does not expose new tables automatically, the migration already grants `anon` / `authenticated` access and enables RLS.

## Local development

```bash
pnpm install
cp .env.example apps/web/.env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

The public GitHub Pages site is [https://aliattia10.github.io/live-translate-meetings/](https://aliattia10.github.io/live-translate-meetings/). It is published from the `gh-pages` branch. That host serves the static pages, including the in-browser listen translator. Sign-in, rooms, waitlist, and the bot need the Next.js server and the env vars above.

To refresh the Pages site after a change:

```bash
pnpm --filter web build:pages
```

Then copy `apps/web/out` onto the `gh-pages` branch, including a `.nojekyll` file, and push that branch.

Without env vars, the landing and legal pages still render. Sign-in, waitlist, room lookup, and LiveKit join need the keys above.

## Zoom and Google Meet

`/listen` is the no-bot path. In Chrome or Edge, join the call, open Listen, and pick a language channel. One person can choose Spanish while another chooses French. Share the meeting tab and turn on Share tab audio. For the Zoom or Meet desktop app, share the screen and turn on system audio. With no Gladia key, the page downloads Whisper and a translation model once, translates in the browser, and speaks each phrase with the browser voice. If `GLADIA_API_KEY` is set, the server opens a Gladia speech-translation session for that one channel and the browser plays the returned voice. The key is never sent to the browser. If Gladia cannot start the channel, the page falls back to the free translator. Spanish and several other Gladia channels need `GLADIA_VOICE_ID`, because Gladia's default voice has no preset for them. Turn the meeting volume down so the translated speech is the one you follow. The free voice is not a clone of the speaker.

`/bot` sends a named bot through MeetStream. The host admits it. Each attendant opens the caption page and picks a language. MeetStream posts captions to `/api/bots/webhook`, so `NEXT_PUBLIC_APP_URL` must be a public HTTPS URL. Local testing needs a tunnel. Zoom meetings outside your own Zoom app also need the Zoom credentials MeetStream documents. Bot sessions live in the running server process.

## Verify Slice 1 and 2

1. Landing shows hero, how it works, languages, pricing, FAQ, waitlist.
2. `/legal/privacy`, `/legal/terms`, `/legal/open-source-notices` load.
3. Host signs in, creates a room, and sees it on the dashboard.
4. A second browser opens `/room/[slug]`, completes the lobby, and joins with microphone audio.
