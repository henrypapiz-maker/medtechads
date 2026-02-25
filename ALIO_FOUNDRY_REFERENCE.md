# Alio Foundry Website — Cross-Repo Reference

Use this file as context when working in any repo that integrates with or references the Alio Foundry website.

## Source Repository

- **GitHub:** `https://github.com/henrypapiz-maker/AlioFoundryWebsiteFeb82026v1.5`
- **Main branch:** `Main`
- **Main branch URL:** `https://github.com/henrypapiz-maker/AlioFoundryWebsiteFeb82026v1.5/tree/Main`
- **Production deployment:** Vercel (auto-deploys from `Main`)

---

## What This Repo Is

A Node.js/Express marketing website for Alio Foundry with:
- A public-facing site (`src/public/`) — landing page, intelligence report, results, about, tools pages
- Serverless API endpoints (`api/`) deployed as Vercel Functions
- Neon Postgres database for subscriber management
- Resend API for transactional and campaign email delivery
- GitHub Actions workflows for automated weekly newsletter generation and publishing

---

## API Endpoints

Base URL (production): `https://aliofoundry.com`

All `/api/*` routes are Vercel Serverless Functions. CORS headers are set globally via `vercel.json`.

### Public Endpoints (no auth required)

| Method | Path | Purpose |
|--------|------|---------|
| `POST` | `/api/subscribe` | Add or reactivate a subscriber |
| `POST` | `/api/contact` | Submit the contact form |
| `GET` | `/api/unsubscribe?email=&id=` | Unsubscribe via email link (renders HTML page) |
| `POST` | `/api/unsubscribe` | Programmatic unsubscribe |
| `GET` | `/api/email-health` | Check SMTP/Resend connectivity |

---

#### `POST /api/subscribe` — key fields

```json
{
  "email": "required",
  "first_name": "optional",
  "last_name": "optional",
  "company": "optional",
  "title": "optional",
  "industry": "optional",
  "seniority": "optional",
  "company_size": "optional",
  "location": "optional",
  "linkedin_url": "optional",
  "source": "optional — e.g. 'website', 'ads', 'github'",
  "source_detail": "optional — specific campaign or page",
  "referrer_url": "optional",
  "landing_page": "optional",
  "utm_source": "optional",
  "utm_medium": "optional",
  "utm_campaign": "optional",
  "utm_content": "optional",
  "utm_term": "optional",
  "tags": ["optional", "array", "of", "tag", "names"],
  "persona": "optional",
  "notes": "optional"
}
```

**Behavior:**
- If the email already exists and the subscriber is inactive, it will be reactivated.
- `tags` are resolved by name; new tag names are created automatically.
- A welcome email is sent via Resend on successful new subscription.

---

#### `POST /api/contact` — key fields

```json
{
  "name": "required",
  "email": "required",
  "message": "required",
  "company": "optional",
  "phone": "optional"
}
```

**Behavior:**
- Sends a notification email to the Alio Foundry team via Resend.
- Returns `200` on success, `400` on validation failure.

---

#### `GET /api/unsubscribe?email=&id=`

Query parameters:
- `email` — subscriber email address (URL-encoded)
- `id` — subscriber UUID (from the database)

**Behavior:**
- Renders a confirmation HTML page and marks the subscriber inactive in Neon Postgres.
- Used in the footer unsubscribe link of all campaign emails.

---

#### `POST /api/unsubscribe` — key fields

```json
{
  "email": "required"
}
```

**Behavior:**
- Programmatic/API-driven unsubscribe (no HTML response).
- Sets `active = false` on the subscriber record.

---

#### `GET /api/email-health`

No parameters required.

**Behavior:**
- Pings the Resend API to verify connectivity and API key validity.
- Returns a JSON status object. Useful for uptime monitoring.

---

## Environment Variables

The following env vars must be set in Vercel (and locally in `.env`) for the site to function:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Neon Postgres connection string |
| `RESEND_API_KEY` | Resend API key for transactional email |
| `FROM_EMAIL` | Sender address (e.g. `hello@aliofoundry.com`) |
| `CONTACT_RECIPIENT_EMAIL` | Where contact form submissions are sent |
| `GITHUB_TOKEN` | Used by GitHub Actions for newsletter automation |
| `OPENAI_API_KEY` | Used by newsletter generation workflow (if applicable) |

> Never commit `.env` to source control. Vercel manages production secrets via its dashboard.

---

## Database — Neon Postgres

**Provider:** [Neon](https://neon.tech)

### Key Table: `subscribers`

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | Primary key, auto-generated |
| `email` | `text` | Unique, required |
| `first_name` | `text` | Optional |
| `last_name` | `text` | Optional |
| `company` | `text` | Optional |
| `title` | `text` | Optional |
| `industry` | `text` | Optional |
| `seniority` | `text` | Optional |
| `company_size` | `text` | Optional |
| `location` | `text` | Optional |
| `linkedin_url` | `text` | Optional |
| `source` | `text` | e.g. `'website'`, `'ads'`, `'github'` |
| `source_detail` | `text` | Specific campaign or page |
| `referrer_url` | `text` | Optional |
| `landing_page` | `text` | Optional |
| `utm_source` | `text` | Optional |
| `utm_medium` | `text` | Optional |
| `utm_campaign` | `text` | Optional |
| `utm_content` | `text` | Optional |
| `utm_term` | `text` | Optional |
| `persona` | `text` | Optional |
| `notes` | `text` | Optional |
| `active` | `boolean` | `true` = subscribed, `false` = unsubscribed |
| `created_at` | `timestamptz` | Auto-set on insert |
| `updated_at` | `timestamptz` | Auto-updated on change |

### Key Table: `tags`

Subscribers can have many tags; tags can belong to many subscribers (many-to-many via `subscriber_tags`).

| Column | Type | Notes |
|--------|------|-------|
| `id` | `uuid` | Primary key |
| `name` | `text` | Unique tag name |

---

## GitHub Actions Workflows

Located in `.github/workflows/` in the source repo.

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `newsletter.yml` | Weekly schedule (cron) | Generates and sends the weekly newsletter via the Resend API |
| *(add others as needed)* | | |

Workflows use repository secrets mirroring the Vercel env vars above.

---

## Frontend Pages

All pages are static HTML/CSS/JS served from `src/public/`:

| Page | Path | Description |
|------|------|-------------|
| Landing | `/` | Main marketing page with subscribe form |
| Intelligence Report | `/intelligence-report` | Lead magnet / content page |
| Results | `/results` | Case studies / proof page |
| About | `/about` | Company/team information |
| Tools | `/tools` | Product or resource listing |

---

## Deployment

- **Platform:** Vercel
- **Auto-deploy:** Every push to `Main` triggers a production deployment.
- **Serverless Functions:** All files in `api/` are deployed as Vercel Functions automatically.
- **CORS:** Configured globally in `vercel.json` — no per-function CORS headers needed.

---

## Notes for Integrating Repos

When integrating another repo (e.g. an ads platform, CRM, or data pipeline) with the Alio Foundry website:

1. Use `POST /api/subscribe` with a `source` field that identifies your repo/campaign (e.g. `"source": "medtechads"`).
2. Pass UTM parameters when available so attribution is preserved in the database.
3. All API calls should target `https://aliofoundry.com` in production.
4. There is no API key required for public endpoints, but keep usage reasonable — no bulk import loops.
5. For internal/admin operations, access the Neon database directly using `DATABASE_URL`.
