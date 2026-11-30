# Шинэ Жил 2027

Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui-style components + Framer Motion + MongoDB.

## Run
1. `npm install`
2. `cp .env.example .env.local` and fill in the values (see below)
3. `npm run dev` → http://localhost:3000 (participants) and http://localhost:3000/organizer (organizer)

## What you must get
| Variable | How to get it |
|---|---|
| `MONGODB_URI` | MongoDB Atlas (free M0) → Create cluster → Database Access: add user → Network Access: allow your IP (or 0.0.0.0/0 for Vercel) → Connect → Drivers → copy the connection string, put the user's password in it |
| `MONGODB_DB` | any name, e.g. `monita` (created automatically) |
| `AUTH_SECRET` | run `openssl rand -base64 32` and paste the result |
| `ADMIN_PASSWORD` | choose a long random password (only you, the organizer, know it) |
| `APP_URL` | `http://localhost:3000` locally; the final public HTTPS URL after deploying (used in email links) |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | send directly from your Gmail account. Enable 2-Step Verification in your Google Account, then create an App Password; use that password here, not your regular Gmail password. |
| `EMAIL_FROM` | optional for Gmail (defaults to `GMAIL_USER`; if set, use the same Gmail address). Alternatively, use Resend with `RESEND_API_KEY` and a sender address on a verified domain. |

## Security model
- Participants select their preloaded name, enter their own email, and set a password on first sign-in. Passwords are stored as scrypt hashes; sign-in only shows non-secret event info.
- The organizer can send a personalized final email with the event time and place, each participant's Monita assignment, personal dress code, and event colors after completing those details.
- Participants' private Monita preferences and gender are visible only to the organizer. The organizer can assign partners manually or use the weighted random draw; the complete assignment map is stored in MongoDB and never sent as a list.
- Organizers can add or remove participants while the wheel is open. Roster changes use a MongoDB transaction under the wheel lock (requires a replica set, such as Atlas). Removed names are cleared from preferences and exclusions. Existing draws are preserved where possible; affected draws and any additional pairs needed to let the remaining people finish are unlocked, preferring pairs that have not been spun. Those people must spin again. A roster change also turns off the final Monita release; review the updated pairs and resend any affected final emails before releasing again.
- Preferences for names no longer in the participant list are omitted when loading or saving, so removed or renamed participants do not block continuing to the wheel.
- A person sees their Monita only through their private link `/m/<token>` (token is emailed; only its SHA-256 hash is stored). Typing someone else's email cannot reveal their Monita.
- Organizer area is protected by `ADMIN_PASSWORD` + signed httpOnly cookie, checked on every admin API route.
- Rate limiting is in-memory (fine for one instance; use Upstash/Redis if you scale out).

## Deploy
### Vercel deployment

1. Push the project to a Git provider. Keep `.env`, `.env.local`, and other `.env.*` files out of source control; only `.env.example` is safe to commit.
2. In Vercel, choose **Add New Project** and import the repository. Set the **Root Directory** to the project folder if this is a monorepo.
3. Keep the framework preset as **Next.js** and the default build command (`next build` / `npm run build`). The existing `vercel.json` only selects the Next.js framework; API routes deploy with the app and need no separate server.
4. Add these values under **Project Settings → Environment Variables** for the Production environment (and Preview if you want preview deployments to use a separate database):
   - `MONGODB_URI`
   - `MONGODB_DB`
   - `AUTH_SECRET` — generate a new production-only secret with `openssl rand -base64 32`
   - `ADMIN_PASSWORD` — use a strong, unique organizer password, not a local/test password
   - `APP_URL` — the final public HTTPS URL with no trailing slash (for example, your production Vercel domain or custom domain)
   - `GMAIL_USER` and `GMAIL_APP_PASSWORD` to send from your Gmail account. In Google Account Security, enable 2-Step Verification and create an App Password; never use your regular password. Optionally set `EMAIL_FROM` to a display name with the same Gmail address, e.g. `Монита <you@gmail.com>`.
   - Alternatively, set `RESEND_API_KEY` and `EMAIL_FROM` for Resend after verifying your sender domain. If both services are configured, Gmail is used.
5. In MongoDB Atlas, create a database user with a strong password and allow connections from Vercel. Standard Vercel deployments may not have fixed outbound IPs; if using Atlas `0.0.0.0/0`, be aware this allows connections from any IP and compensate with a strong database password and database-scoped permissions.
6. Deploy, then use the production URL to verify the participant page, `/organizer` login, registration, and the database-backed APIs. Confirm email delivery with a test before inviting everyone.
7. If environment variables change, redeploy so the new values are applied.

Do not copy development database credentials or local secrets into production. Use a separate Atlas database for Preview deployments to avoid test activity changing live participant data. The app uses MongoDB and server-side Node.js APIs, so it is not configured for static export or the Edge runtime.
# monita_multimedia
