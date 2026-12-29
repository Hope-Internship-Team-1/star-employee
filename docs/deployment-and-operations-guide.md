# Deployment and Operations Guide

Covers the two frontend repositories — `star-employee` (job-seeker app) and `star-employee-employer` (employer console) — and how they connect to the API. The API lives in a separate repository, `star-employee-api`, and is owned and deployed there.

---

## 1. Architecture at a glance

| Part                 | Where it runs                               | How it is deployed                              | Production URL                |
| -------------------- | ------------------------------------------- | ----------------------------------------------- | ----------------------------- |
| Job-seeker SPA       | Cloudflare Workers static assets            | `wrangler deploy` from the built `dist/` folder | `https://xeyla.site`          |
| Employer console SPA | Cloudflare Workers static assets            | `wrangler deploy` from the built `dist/` folder | `https://employer.xeyla.site` |
| REST API             | Xeyla's server, `https://xeyla.site/api`    | Separate repository (`star-employee-api`)       | `https://xeyla.site/api`      |
| File uploads         | Backend endpoint `POST /uploads/attachment` | Same API                                        | —                             |

Both frontends are pure static single-page applications. They have no server runtime, no database, and no secrets beyond the build-time environment variables below. They share one API and one session cookie.

---

## 2. Environments and branches

The same branch model applies to both frontend repositories:

| Branch                  | Purpose                               | URL               |
| ----------------------- | ------------------------------------- | ----------------- |
| `main`                  | Production-ready                      | Production domain |
| `staging`               | Pre-production checks and smoke tests | Staging URL       |
| `dev`                   | Integration branch                    | —                 |
| `feature/*`, `hotfix/*` | Work branches                         | —                 |

Never push directly to `main`, `dev` or `staging`. Change ships as a PR with at least one approval, green CI and an up-to-date branch.

---

## 3. Environment variables

Each frontend repo defines its own `.env.example`, copied to `.env` locally. `.env` is gitignored and must never be committed.

**`star-employee` (job-seeker)**

| Variable               | Used by                  | Notes                                                                                   |
| ---------------------- | ------------------------ | --------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`    | `src/services/client.ts` | Base URL of the API, e.g. `https://xeyla.site/api`. No trailing slash.                  |
| `VITE_APPLY_TOKEN_KEY` | `src/lib/jobToken.ts`    | Key that derives apply-link tokens for `/apply/<token>` routes. Has a fallback default. |

**`star-employee-employer` (employer console)**

| Variable              | Used by                                | Notes                                                            |
| --------------------- | -------------------------------------- | ---------------------------------------------------------------- |
| `VITE_API_BASE_URL`   | `src/services/client.ts`               | Same API base, e.g. `https://xeyla.site/api`. No trailing slash. |
| `VITE_JOB_SEEKER_URL` | the “For job seekers” link / redirects | Job-seeker site, e.g. `https://xeyla.site`.                      |

**All values are inlined at build time by Vite.** Changing any of them requires a rebuild and redeploy; they are not read at runtime.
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

The employer console is the same setup from its own repository:

```bash
git clone https://github.com/Hope-Internship-Team-1/star-employee-employer.git
cd star-employee-employer
git checkout dev
bun install
cp .env.example .env
bun run dev
```

Its `.env` needs both `VITE_API_BASE_URL` and `VITE_JOB_SEEKER_URL`. It prints its own port when `5173` is taken (Vite defaults to `5174`). Both `http://localhost:5173` and `http://localhost:5174` are in the API CORS allow-list for local work.

---

## 5. Build

```bash
bun install --frozen-lockfile
bun run build
```

`bun run build` runs `tsc -b` and then `vite build`, producing `dist/`. The build fails on any TypeScript error. Both frontend repos use the same command.

---

## 6. CI

Both frontend repos run the same pipeline in `.github/workflows/ci.yml` on every push and PR targeting `main`, `dev` or `staging`. Three jobs run in order:

1. **lint** — `bun run lint` then `bun run format:check`
2. **test** — `bun run test` (Vitest)
3. **build** — `bun run build`

A PR is mergeable only when all three are green, it has one approval and it is up to date with its base.

---

## 7. Deploying the job-seeker frontend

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

## 8. Deploying the employer console

The employer console is a second Cloudflare Workers project with its own `wrangler.jsonc`:

```jsonc
{
  "name": "star-employee-employer",
  "compatibility_date": "2026-11-19",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application",
  },
}
```

Same deploy steps, run from the `star-employee-employer` repository:

```bash
bun install --frozen-lockfile
bun run build
bunx wrangler deploy
```

Production URL: `https://employer.xeyla.site`. The build-time `VITE_API_BASE_URL` must point at the production API (`https://xeyla.site/api`) and `VITE_JOB_SEEKER_URL` at `https://xeyla.site`.

### CORS allow-list on the API

The API (`star-employee-api`, `main.go`) only answers browser requests from explicitly allowed origins. Adding a new frontend host means adding that origin there and redeploying the API. The list covers `http://localhost:5173`, `http://localhost:5174`, `http://127.0.0.1:5173`, `http://localhost:8080`, `https://staging-staremployee.xeyla.id`, `https://xeyla.site`, `https://xeyla.site/api`, `https://api-hopu.xeyla.id` and `https://employer.xeyla.site`.

If the console cannot sign in or every request fails with a CORS error, check this first: a missing origin looks exactly like a dead API from the browser.

### Employer demo accounts

Seeding creates one HR account per company: `hr.<company-slug>@staremployee.id` (for example `hr.astra-international@staremployee.id`). These are the only accounts that can sign in to the employer console; a job-seeker account is refused with “This account does not have employer workspace access.”

The password comes from `EMPLOYER_DEMO_PASSWORD` on the API, falling back to the default in `seed/employers.go`. Share it with the team directly; never write it in a doc, issue or PR.

**After every deploy, run the employer staging smoke test** (`docs/staging-smoke-test-employer.md`).

---

## 9. Rolling back

Both frontends are stateless, so rollback is safe and instant:

- **Fastest:** Cloudflare dashboard → Workers & Pages → `star-employee` (or `star-employee-employer`) → Deployments → roll back to the previous deployment.
- **Or:** revert the offending PR on `main` (or deploy the previous commit through `wrangler deploy` from a checked-out tag).

Because the frontends and API are separate repositories, a frontend rollback does not roll back the API. If a change depends on new API fields, coordinate both sides.

---

## 10. Operations notes

- **Logs:** `bunx wrangler tail` streams live Worker logs for the deployed frontend (`star-employee` or `star-employee-employer`). API logs live with the API deployment.
- **API documentation:** Swagger is served by the API at `https://xeyla.site/api/docs/index.html#/`.
- **Data and backups:** owned by the API repository. The daily database backup is part of the production-standard checklist; verify it with the API owner rather than from this repository.
- **Uploads:** never expose a raw URL input for a file. All uploads go through `uploadAttachment` in `src/services/uploads.ts` (`POST /uploads/attachment`), then the returned URL is saved.
- **Sessions:** login state comes only from `GET /users/me` (job-seeker) and `GET /employer/me` (employer). Do not infer login from another endpoint failing.
- **Employer accounts:** check `GET /employer/me` returns 403 for a job-seeker session; a valid employer session returns the user and company.
- **Locales:** job-seeker routes exist under `/en/...` and `/id/...`; the employer console stores the chosen language in the browser (`star-employer.locale`) and has both copy packs on every screen. A new screen must be added to both language packs or the copy check fails at review.

---

## 11. Production-standard checklist (verify before launch)

**Shared**

- [ ] Staging URL is reachable over HTTPS with a valid certificate
- [ ] `VITE_API_BASE_URL` in the production build points at the production API over HTTPS
- [ ] Daily database backup verified with the API owner
- [ ] CORS allow-list on the API includes the production origins (`https://xeyla.site`, `https://employer.xeyla.site`)

**Job-seeker app (`star-employee`)**

- [ ] Demo job-seeker account exists and can sign in on staging
- [ ] Apply links and résumé uploads work cross-origin (the API must allow credentials and the frontend origin)
- [ ] Smoke test (`docs/staging-smoke-test.md`) passes on the deployed build
- [ ] Both locales checked on at least the home, jobs, job detail, growth, career classes and legal screens

**Employer console (`star-employee-employer`)**

- [ ] Production domain `https://employer.xeyla.site` is reachable over HTTPS with a valid certificate
- [ ] Demo HR account (`hr.<company-slug>@staremployee.id`) signs in on staging and production
- [ ] `VITE_JOB_SEEKER_URL` points at the production job-seeker site
- [ ] Smoke test (`docs/staging-smoke-test-employer.md`) passes on the deployed build
- [ ] Both locales (EN / ID) checked on every screen, including the account menu switch
