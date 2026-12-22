# ARYA — A Birthday Website With A Secret Wish Mailbox

React + Vite birthday website featuring:
- Playful editorial stationery design (warm cream, cherry/tomato red, burnt orange, butter yellow & blue accents)
- Split paper-curtain opening experience
- Interactive birthday cake with clickable candles & confetti
- Wax-sealed animated birthday letter envelope
- Local Canvas typographic digital portrait of Arya (Binary Mode + Hacker ASCII Mode)
- Secret Wish Mailbox backed by Supabase + protected Owner Inbox at `/#/inbox`

## Quick Start (Frontend Only)
```bash
npm install
npm run dev
```

## Connecting Real Wish Delivery (Supabase)
1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor (replace `OWNER_EMAIL_HERE` with your exact owner email).
2. In Supabase Authentication -> Providers -> Email, disable public signups (`Allow new users to sign up`), then add your owner user manually under Authentication -> Users.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (keep `.env` untracked in git).
4. Optional email notifications: deploy `supabase/functions/notify-wish/index.ts`, set `RESEND_API_KEY` and `OWNER_EMAIL` secrets, and attach an `INSERT` Database Webhook on `public.wishes`.
5. Run `npm run build` and deploy. If hosting on GitHub Pages, enable Pages -> Source: **GitHub Actions** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Repository Settings -> Secrets and variables -> Actions (`.github/workflows/deploy.yml` is already configured).
