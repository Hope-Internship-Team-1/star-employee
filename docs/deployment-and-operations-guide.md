# Deployment and Operations Guide

Covers the frontend repository `star-employee`. The API lives in a separate repository, `star-employee-api`, and is owned and deployed there.

---

## 1. Architecture at a glance

| Part         | Where it runs                               | How it is deployed                              |
| ------------ | ------------------------------------------- | ----------------------------------------------- |
| Frontend SPA | Cloudflare Workers static assets            | `wrangler deploy` from the built `dist/` folder |
| REST API     | Xeyla's server, `https://xeyla.site/api`    | Separate repository (`star-employee-api`)       |
| File uploads | Backend endpoint `POST /uploads/attachment` | Same API                                        |

The frontend is a pure static single-page application. It has no server runtime, no database, and no secrets beyond the two build-time environment variables below.

---

## 2. Environments and branches

| Branch                  | Purpose                               | URL               |
| ----------------------- | ------------------------------------- | ----------------- |
| `main`                  | Production-ready                      | Production domain |
| `staging`               | Pre-production checks and smoke tests | Staging URL       |
| `dev`                   | Integration branch                    | —                 |
| `feature/*`, `hotfix/*` | Work branches                         | —                 |

Never push directly to `main`, `dev` or `staging`. Change ships as a PR with at least one approval, green CI and an up-to-date branch.

---

## 3. Environment variables

Defined in `.env.example`, copied to `.env` locally. `.env` is gitignored and must never be committed.

| Variable               | Used by                  | Notes                                                                                   |
| ---------------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`    | `src/services/client.ts` | Base URL of the API, e.g. `https://xeyla.site/api`. No trailing slash.                  |
| `VITE_APPLY_TOKEN_KEY` | `src/lib/jobToken.ts`    | Key that derives apply-link tokens for `/apply/<token>` routes. Has a fallback default. |

**Both values are inlined at build time by Vite.** Changing either one requires a rebuild and redeploy; they are not read at runtime.
`VITE_APPLY_TOKEN_KEY` also changes the tokens generated for apply links — changing it invalidates any `/apply/...` URL already shared.

---

## 4. Local setup

Requirements: Git, Bun 1.4.x (CI uses 1.4.2).

```bash
git clone https://github.com/Hope-Internship-Team-1/star-employee.git
cd star-employee
git checkout dev
bun install
cp .env.example .env     # PowerShell: Copy-Item .env.example .env
bun run dev
```

Open the URL printed in the terminal (default `http://localhost:5173`).
Set `VITE_API_BASE_URL` in `.env` to the API you want to talk to before running.

---

## 5. Build

```bash
bun install --frozen-lockfile
bun run build
```

`bun run build` runs `tsc -b` and then `vite build`, producing `dist/`. The build fails on any TypeScript error.

---

## 6. CI

`.github/workflows/ci.yml` runs on every push and PR targeting `main`, `dev` or `staging`. Three jobs run in order:

1. **lint** — `bun run lint` then `bun run format:check`
2. **test** — `bun run test` (Vitest)
3. **build** — `bun run build`

A PR is mergeable only when all three are green, it has one approval and it is up to date with its base.

---

## 7. Deploying the frontend

Deployment uses Cloudflare Workers with static assets, configured in `wrangler.jsonc`:

```jsonc
{
  "name": "star-employee",
  "compatibility_date": "2026-11-19",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application",
  },
}
```

`not_found_handling: "single-page-application"` is required: it serves `index.html` for every unknown path, which is what makes deep links such as `/en/jobs/job_001` or `/en/growth` work on refresh.

Steps:

```bash
bun install --frozen-lockfile
bun run build
bunx wrangler deploy
```

Authentication for `wrangler` is either `bunx wrangler login` on a workstation or a `CLOUDFLARE_API_TOKEN` secret in CI. The account and domain are owned by the team lead — confirm which account before deploying.

**After every deploy, run the staging smoke test** (`docs/staging-smoke-test.md`).

---

## 8. Rolling back

The frontend is stateless, so rollback is safe and instant:

- **Fastest:** Cloudflare dashboard → Workers & Pages → `star-employee` → Deployments → roll back to the previous deployment.
- **Or:** revert the offending PR on `main` (or deploy the previous commit through `wrangler deploy` from a checked-out tag).

Because the frontend and API are separate repositories, a frontend rollback does not roll back the API. If a change depends on new API fields, coordinate both sides.

---

## 9. Operations notes

- **Logs:** `bunx wrangler tail` streams live Worker logs for the deployed frontend. API logs live with the API deployment.
- **API documentation:** Swagger is served by the API at `https://xeyla.site/api/docs/index.html#/`.
- **Data and backups:** owned by the API repository. The backup requirement is part of the production-standard checklist; verify it with the API owner rather than from this repository.
- **Uploads:** never expose a raw URL input for a file. All uploads go through `uploadAttachment` in `src/services/uploads.ts` (`POST /uploads/attachment`), then the returned URL is saved.
- **Sessions:** login state comes only from `GET /users/me`. Do not infer login from another endpoint failing.
- **Locales:** every route exists under `/en/...` and `/id/...`. A new screen must be added to both language packs or the CI build will not be affected but the copy check will fail at review.

---

## 10. Production-standard checklist (verify before launch)

- [ ] Staging URL is reachable over HTTPS with a valid certificate
- [ ] Demo account exists and can sign in on staging
- [ ] `VITE_API_BASE_URL` in the production build points at the production API over HTTPS
- [ ] Apply links and résumé uploads work cross-origin (the API must allow credentials and the frontend origin)
- [ ] Daily database backup verified with the API owner
- [ ] Smoke test (`docs/staging-smoke-test.md`) passes on the deployed build
- [ ] Both locales checked on at least the home, jobs, job detail, growth, career classes and legal screens
