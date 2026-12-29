# Code and Account Handover Checklist

Employment Star — Team 1 (job-seeker app, employer console, API)

**Status: draft (W7).** To be completed and signed by both sides in W8 (closing week). Every box is ticked only when the receiving side can repeat the action itself.

---

## 1. Code

| Repository                                      | Contents                                  | Branch model                                 | Owner                  |
| ----------------------------------------------- | ----------------------------------------- | -------------------------------------------- | ---------------------- |
| `Hope-Internship-Team-1/star-employee`          | Job-seeker SPA (`xeyla.site`)             | `main` / `staging` / `dev` / `feature/*`     | Hope-Internship-Team-1 |
| `Hope-Internship-Team-1/star-employee-employer` | Employer console (`employer.xeyla.site`)  | `main` / `staging` / `dev` / `feature/*`     | Hope-Internship-Team-1 |
| `Hope-Internship-Team-1/star-employee-api`      | REST API (`xeyla.site/api`) and seed data | `main` / `staging` / `develop` / `feature/*` | Hope-Internship-Team-1 |

- [ ] Repository ownership / admin access for both sides confirmed on all three repos
- [ ] `main` of each repo matches the production deployment
- [ ] All W6/W7 PRs merged or closed with a reason (delivery issue / PR numbers recorded)
- [ ] CI green on `main` of all three repos (lint, test, build)
- [ ] Clone and run steps confirmed by the receiving side using the READMEs and `docs/engineering-standards.md`
- [ ] No secrets committed: no `.env`, tokens, keys or passwords in the repos (spot-checked)
- [ ] Branch protection on `main`, `dev`/`develop` and `staging` reviewed with the receiving side

---

## 2. Environments and infrastructure

| Item                  | Value / owner                                                                                    | Handed over |
| --------------------- | ------------------------------------------------------------------------------------------------ | ----------- |
| Job-seeker production | `https://xeyla.site` (Cloudflare Workers project `star-employee`)                                | [ ]         |
| Employer production   | `https://employer.xeyla.site` (Cloudflare Workers project `star-employee-employer`)              | [ ]         |
| API production        | `https://xeyla.site/api` (Xeyla server, `star-employee-api`)                                     | [ ]         |
| API docs              | `https://xeyla.site/api/docs/index.html#/`                                                       | [ ]         |
| DNS + HTTPS           | `xeyla.site`, `employer.xeyla.site`; TLS certificate valid; redirects checked                    | [ ]         |
| CORS allow-list       | `star-employee-api` `main.go`: `https://xeyla.site`, `https://employer.xeyla.site`, staging host | [ ]         |
| Cloudflare account    | Workers & Pages access (team lead owns the account)                                              | [ ]         |
| API host access       | Server / deployment access for `star-employee-api`                                               | [ ]         |
| Database              | Connection and admin access confirmed with the API owner                                         | [ ]         |
| Backups               | Daily database backup verified; restore procedure known                                          | [ ]         |
| Logs                  | `wrangler tail` for both Workers; API logs                                                       | [ ]         |

- [ ] Staging URLs reachable over HTTPS with a valid certificate (job-seeker and employer)
- [ ] Production URLs reachable over HTTPS with a valid certificate (job-seeker and employer)
- [ ] Deploy steps repeatable by the receiving side (`docs/deployment-and-operations-guide.md`)
- [ ] Rollback path known (Cloudflare deployment rollback; revert PR on `main`)

---

## 3. Accounts

| Account                                      | Purpose                                                      | Where / form                     | Handed over |
| -------------------------------------------- | ------------------------------------------------------------ | -------------------------------- | ----------- |
| Job-seeker demo account                      | End-to-end demo and smoke tests (resume ≥ 70%, applications) | Email + password shared directly | [ ]         |
| Employer demo HR account                     | Employer console demo (`hr.<company-slug>@staremployee.id`)  | Email + password shared directly | [ ]         |
| GitHub organisation access                   | Repos, issues, PRs                                           | Hope-Internship-Team-1           | [ ]         |
| Cloudflare account access                    | Workers & Pages, domains                                     | Team lead account                | [ ]         |
| API host / SSH access                        | `star-employee-api` deployment                               | Xeyla server                     | [ ]         |
| Database access                              | Data checks and backups                                      | With API owner                   | [ ]         |
| Demo password env (`EMPLOYER_DEMO_PASSWORD`) | Employer demo sign-in on the API                             | API environment                  | [ ]         |

- [ ] Both demo accounts sign in on production and staging
- [ ] Demo credentials recorded in the receiving side's password manager (not in the repo)
- [ ] Any account only the intern team can sign into is transferred or its owner named

---

## 4. Data and assets

| Dataset              | Count                     | Location                                                  | Source / provenance                                                                 |
| -------------------- | ------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Companies            | 200                       | `star-employee-api` `seed/companies.json`                 | Real job-board listings + official company sites (see `docs/source-description.md`) |
| Jobs                 | 500                       | `seed/jobs.json`                                          | Real postings from JobStreet, Dealls, Tech in Asia, Kalibrr                         |
| Institutions         | 300                       | `seed/institutions.json`                                  | PDDIKTI-derived dataset                                                             |
| Career classes       | 20 classes / 162 chapters | `seed/classes.csv`, `chapters.csv`, `transcript_cues.csv` | Public YouTube videos                                                               |
| Candidate pool       | 200                       | Generated at seed time (`seed/candidates.go`)             | Synthetic, anonymised demo profiles                                                 |
| Employer HR accounts | 1 per company             | Generated at seed time (`seed/employers.go`)              | Synthetic demo accounts                                                             |

- [ ] Seed data imports cleanly from a fresh database (`seed.Run`)
- [ ] Live counts verified on production: 500 jobs, 200 companies, 300 institutions, 20 classes
- [ ] Data provenance and the source data pack delivered (`docs/source-description.md`)
- [ ] Application records from seeded candidates linked to company jobs (tracked in `star-employee-api` issue #29)
- [ ] Uploaded user files (attachments, résumés) location and retention known with the API owner

---

## 5. Documentation pack

- [ ] `docs/user-manual.en.md` — job-seeker student manual (EN)
- [ ] `docs/user-manual.id.md` — job-seeker student manual (ID)
- [ ] `docs/user-manual.employer.en.md` — employer administrator manual (EN)
- [ ] `docs/user-manual.employer.id.md` — employer administrator manual (ID)
- [ ] `docs/deployment-and-operations-guide.md` — deployment and operations (both frontends + API)
- [ ] `docs/staging-smoke-test.md` — job-seeker smoke test
- [ ] `docs/staging-smoke-test-employer.md` — employer console smoke test
- [ ] `docs/source-description.md` — data and content provenance
- [ ] `docs/glossary.md` — EN/ID glossary
- [ ] `docs/engineering-standards.md` — stack, checks, branch rules
- [ ] `docs/handover-checklist.md` — this sheet

---

## 6. Open items at handover

Record each remaining item with a reason and a new owner/deadline. Unmet items must not be silently dropped.

| Item                                                                  | Status      | Reason / owner / new deadline |
| --------------------------------------------------------------------- | ----------- | ----------------------------- |
| `star-employee-api` #29 — seeded applications (`applying to` records) | open        |                               |
| `star-employee-api` #30–#36 — W7 employer endpoints                   | open        |                               |
| W7 employer screens behind #30–#36                                    | in progress |                               |
| Any defect found in the final acceptance list                         | open        |                               |

---

## 7. Final verification before signing

- [ ] Job-seeker smoke test passes on production (`docs/staging-smoke-test.md`)
- [ ] Employer console smoke test passes on production (`docs/staging-smoke-test-employer.md`)
- [ ] Both locales reviewed on all delivered screens (EN / ID)
- [ ] W7 acceptance list reviewed together; unmet items recorded above with reason and new deadline
- [ ] Production domain, accounts and backups handed over and exercised by the receiving side

---

## 8. Sign-off

By signing, both sides confirm the code, accounts, data and documentation above have been handed over and received.

| Side                                     | Name | Role | Signature | Date |
| ---------------------------------------- | ---- | ---- | --------- | ---- |
| Hope (Employment Star, industry partner) |      |      |           |      |
| Hope Team 1 (internship team)            |      |      |           |      |

Witness (optional, campus supervisor): name, signature, date: ____________________
