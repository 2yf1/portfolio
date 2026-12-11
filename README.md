# Portfolio

A responsive personal portfolio website with a bilingual English/Arabic interface and a private content-management dashboard. The public site reads its published content from Supabase; authorized changes made in the dashboard are stored centrally and become visible to visitors.

## Features

- Responsive portfolio with dark/light themes, Arabic RTL support, and reduced-motion accessibility.
- Dashboard editing for profile, section text, projects, skills, experience, services, contact details, and images.
- Section-level and item-level show/hide controls stored with the published content.
- Supabase Auth sign-in, session refresh, password changes, and an administrator-only user manager.
- Section-scoped editor permissions, verified by a Netlify Function before a content update is accepted.
- Public content is readable; account/permission records are available only to the server-side function.

## Technology

- HTML, CSS, and browser JavaScript
- Node.js 18+ build script and Netlify Functions (Node.js 22 on Netlify)
- Supabase Auth, Postgres, PostgREST, and Row Level Security
- Netlify build and hosting configuration

## Project layout

```text
.
├── assets/                     # Portfolio image assets
├── netlify/functions/          # Server-side API and authorization checks
├── scripts/build.js            # Allowlisted static-site build into dist/
├── tests/admin-api.test.js     # Auth, API-key, and permission tests
├── supabase/schema.sql         # Initial tables, grants, and RLS policy
├── admin.html / admin.css / admin.js
├── index.html / style.css / script.js
├── portfolio-data.js           # Non-secret starter content and merge helpers
├── netlify.toml                # Build, function, route, and security-header config
└── NETLIFY-SETUP.md            # Deployment and first-admin setup guide
```

The Netlify publish directory is `dist/`. The build copies only the browser assets and `assets/`; it does **not** publish this README, SQL, setup instructions, build scripts, or the function source tree as static files. Netlify packages the function separately.

## Local development

Requirements: Node.js 18 or newer and npm.

```bash
npm run build
npm test
```

The automated API tests use mocked Supabase responses (no production environment variables or data). For an end-to-end local preview with Netlify Functions, use Netlify CLI:

```bash
npx netlify-cli dev --port 4173
```

The local function needs the same Supabase environment variables as the deployed function. Retrieve them securely through Netlify CLI or set them in your local shell; never paste credentials into a tracked file. `.env` files are ignored by Git. A plain static server can preview the public layout, but it cannot exercise login, database reads/writes, or server-side authorization.

## Supabase setup

1. Use the existing Supabase project when it is already provisioned; do not create a replacement project for deployment.
2. `supabase/schema.sql` defines `user_permissions` (foreign-keyed to `auth.users`) and `portfolio_content` (a single JSONB document), enables RLS, grants public read-only access to published content, and keeps permission records inaccessible to `anon` and `authenticated` roles.
3. The Netlify Function uses the privileged key only in the server runtime. It verifies each user's access token through Supabase Auth and loads that user's role/section permissions from `user_permissions` before protected operations.
4. The content table is intentionally readable to visitors; the portfolio itself is public. Writes and permission management go through the server function.

The schema file is an initial schema, not a reset script. It contains no table/data deletion, but it does create or replace its named read policy. `supabase/migrations/20261211000100_service_role_table_grants.sql` is an additive, idempotent privilege repair for the server role and changes no rows or policies. Since an existing production database is in use, inspect its current schema, table grants, and policies before applying SQL; do not rerun schema changes on production without a backup and a review.

## Netlify environment

Set these names in the Netlify site environment. Values are intentionally not stored in this repository or in this README:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` — use the project's publishable key or its legacy anon key.
- `SUPABASE_SERVICE_ROLE_KEY` — use the project's server-only secret key or its legacy service-role key. Never expose this value to the browser.
- `PORTFOLIO_ADMIN_EMAIL`
- `ADMIN_BOOTSTRAP_TOKEN` — temporary high-entropy token for first-admin setup; remove it from Netlify after the first administrator is created.

The function supports both current short Supabase API keys and legacy JWT-shaped keys. Current publishable/secret keys are sent in the `apikey` header, not as `Authorization: Bearer` JWTs. When an authenticated user session is present, the user's access token is sent as the bearer token; legacy server keys retain compatibility with the legacy format. The function never returns the server-only key to the browser.

For the one-time bootstrap, create a long random token locally, store it directly as `ADMIN_BOOTSTRAP_TOKEN` in Netlify, and enter it in the first-admin screen. Do not put that token or any password in GitHub, an issue, or chat. After bootstrap, remove the temporary token and redeploy. Change the initial password to a unique passphrase of at least 12 characters.

## Deploy to Netlify

1. Connect this GitHub repository to Netlify, or deploy the current branch from Netlify.
2. Configure the environment variables above using the values already provisioned for the Supabase project.
3. Confirm the Supabase schema and RLS policies match `supabase/schema.sql`; do not replace existing production data.
4. Netlify reads `netlify.toml`, runs `npm run build`, publishes `dist/`, and bundles `netlify/functions/` separately.
5. Open `/admin.html`. Bootstrap the first administrator only if no administrator exists, then sign in. Save content and verify the public site reflects it.

The API route `/api/admin` is rewritten to `/.netlify/functions/admin-api`. Security response headers are configured in `netlify.toml`. The app does not require a frontend Supabase service key or a client-side database password.

## Dashboard and authorization

- The administrator can edit published content, upload images, manage visibility, create editor accounts, choose their allowed sections, update permissions, and delete editor accounts.
- Editors can submit only top-level content sections included in their grants. The server validates each requested section and merges only those keys into the stored record, preserving all other content. Visibility controls and account management are administrator-only.
- RLS denies `anon`/`authenticated` access to `user_permissions`. The service-role function is the only application path for those records.
- Login credentials are submitted to Supabase Auth over HTTPS. Session tokens are held in `sessionStorage`, refreshed when needed, and are not saved as passwords in local storage.

## Secrets and repository hygiene

- Keep `.env`, `.env.local`, Netlify state, credentials, and private keys out of Git. `.gitignore` excludes these and generated build output.
- Never commit a Supabase server key, bootstrap token, password, access token, or service credential. Rotate any real key that was exposed in a public commit or deployment artifact.
- Netlify's secret scanning remains enabled. The public artifact is restricted to `dist/`; it excludes setup notes, SQL, and server source files rather than suppressing scanner findings.
- Only the Supabase publishable/anon key may be delivered to the browser. The server-only key is read from `process.env` by the function at runtime.

## Security and operational notes

- The first-admin bootstrap is guarded by the configured one-time token and only works while no admin record exists. Remove the bootstrap token after successful bootstrap.
- Use a long unique initial password and strong temporary passwords for editor accounts; ask editors to change temporary passwords after sharing them securely.
- Do not grant direct table access to client roles beyond public `SELECT` on `portfolio_content`.
- Local syntax/build checks cannot prove the deployed Netlify environment, Supabase project, Auth provider, or production RLS settings. Verify those in the respective dashboards without exposing their values.
- A basic HTTP static server does not run Netlify Functions; use Netlify CLI for a meaningful local auth/API test.
