# Source Description — Data and Content Provenance

Where the seeded data and the written copy in Employment Star come from, how they were collected, and what is known to be approximate. Nothing was invented to fill a count: where a value could not be sourced it is `null`/empty and recorded below.

Collected and verified in December 2026 (W4 data expansion: 2026-12-15). Full raw dumps, scripts and the independent validation report are in the delivered data pack (`deliverables/data-expansion/`).

---

## 1. Data at a glance

| Dataset                             | Rows                        | Where it lives                                                | Source                                                               |
| ----------------------------------- | --------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------- |
| Companies                           | 200 (`cmp_001`–`cmp_200`)   | API `seed/companies.json`                                     | Public job boards + official company sites                           |
| Jobs                                | 500 (`job_001`–`job_500`)   | API `seed/jobs.json`                                          | Public job-board postings (JobStreet, Dealls, Tech in Asia, Kalibrr) |
| Institutions                        | 300 (`inst_001`–`inst_300`) | API `seed/institutions.json`                                  | PDDIKTI-derived open dataset + official sites                        |
| Career classes                      | 20 classes / 162 chapters   | API `seed/classes.csv`, `chapters.csv`, `transcript_cues.csv` | Public YouTube videos from their creators                            |
| Candidate pool                      | 200                         | Generated at seed time (`seed/candidates.go`)                 | Synthetic, anonymised demo profiles (not real people)                |
| Employer HR accounts                | 1 per company               | Generated at seed time (`seed/employers.go`)                  | Synthetic demo accounts (`hr.<company-slug>@staremployee.id`)        |
| Interview experiences, applications | created by users            | Runtime (database)                                            | Job seekers and employers using the product                          |

---

## 2. Companies and jobs

### Initial seed — 160 companies (`cmp_001`–`cmp_160`), 272 jobs (`job_001`–`job_272`)

- Already present in the API repository before the W4 expansion; not re-collected in W4.
- 87 of the 272 jobs keep their source posting URL (`sourceUrl`, a JobStreet listing). The rest have no retained URL.
- Company names, cities/provinces, industries and job fields follow the schema fixed in the earlier seed build.

### W4 expansion — 40 companies (`cmp_161`–`cmp_200`), 228 jobs (`job_273`–`job_500`)

Added on 2026-12-15 to reach the 200-company / 500-job target. Two independent pipelines, no duplicates between them or against the initial seed.

| Pipeline | Companies                | Jobs                      | Source                                                                                    |
| -------- | ------------------------ | ------------------------- | ----------------------------------------------------------------------------------------- |
| A        | 20 (`cmp_161`–`cmp_180`) | 114 (`job_273`–`job_386`) | **Dealls** (dealls.com) — real active postings in the seven supported provinces           |
| B        | 20 (`cmp_181`–`cmp_200`) | 114 (`job_387`–`job_500`) | **Tech in Asia** (12 companies, 73 jobs) and **Kalibrr Indonesia** (8 companies, 41 jobs) |

How they were collected:

- **Dealls** — the public job index (2,489 active jobs) and company profiles were fetched from the site; 108 profiles screened, 20 employers with 4–8 recent postings in supported cities selected; full detail record fetched for every selected posting. Each row keeps `source_url`, `collected_at` and `collector` (`Hope Team 1`).
- **Tech in Asia** — the site's public job search index (Algolia) was queried for Indonesia-based postings; 12 employers with recent openings selected. Posting URLs use the standard `https://www.techinasia.com/jobs/<id>` pattern.
- **Kalibrr Indonesia** — the Indonesian site (`kalibrr.id`) public job search API; 8 employers with 4+ recent postings in supported cities selected. Posting and company URLs kept on each row.
- **Company details** (founding year, size, industry, description, address) taken from official company sites, public company profiles and the boards themselves.
- **Coordinates** geocoded from office addresses with Photon/OpenStreetMap (`photon.komoot.io`), checked to lie inside Indonesia and in the listed city. Where no published street address existed, city-centre coordinates were used (5 companies).
- **Salary** copied as posted, in integer IDR, only when the posting disclosed both bounds; otherwise both are `null` (76 of the Dealls postings and 74 of the Tech in Asia/Kalibrr postings did not disclose salary).

**Validation of the expansion:**

- Independent validator: **PASS with warnings** — 0 FAIL, 75 WARN, 44 INFO. Counts/IDs, referential integrity, dedupe, enums, provenance and merge totals pass.
- Authenticity spot-check: 71 of 74 sampled rows passed, 0 failed, 3 inconclusive (Tech in Asia pages are JS-rendered; their existence is confirmed in Tech in Asia's public index). No fabricated company or posting was found.
- URL spot-check: 20/20 sampled Dealls posting URLs returned HTTP 200 with matching titles; Tech in Asia and Kalibrr URLs individually checked.

**Documented caveats (not hidden):**

- **Responsibilities and requirements bullets** are selected from a 27-family role/title template library for the W4 jobs, in natural EN + ID, because many source postings expose only partial duty lists. Titles, companies, cities, types, languages, salaries, experience, education, sites, dates and URLs are the real posting values. The real extracted posting text is kept in the raw worklist for replacement.
- **Experience and education** were taken from posting text where stated; where the posting did not state them they were inferred from seniority defaults / the board's own codes (flagged in the notes).
- **`postedHoursAgo`** is computed from the real posting date and clamped to 720 (30 days) for older still-active postings.
- **Tech in Asia city** is given only as “Jakarta”; it was mapped to a Jakarta municipality from the company's office address or title hints.
- **One posting quirk kept as posted**: `job_355` (Bank Shinhan) is listed with city Malang although its title names Jakarta areas; the board's location field was recorded as-is.
- **`highlights`** is empty for the Tech in Asia / Kalibrr jobs (no clean perk list could be extracted without inventing).

---

## 3. Institutions

- **Source:** a PDDIKTI-derived open dataset (`azharangga/datadikti`, `public/pt-locations.json`, 4,357 rows, ultimately from PDDIKTI/PDDIKTI) giving `kode`, `nama`, `kab_kota`, `lintang`, `bujur`, `kelompok`, `pembina`.
- **Selection:** 300 rows (`inst_001`–`inst_300`) spread across provinces and institution types, preferring well-known accredited institutions.
- **Derived fields:** `type` from the name prefix (universitas, institut, sekolah tinggi, politeknik, akademi); `status` (`negeri`/`swasta`) from the dataset's `kelompok`/`pembina`; `province`/`provinceId` from the real city→province mapping (38 provinces, Kepmendagri 2025 reference); `pddikti_code` is the PDDIKTI code.
- **Websites:** taken only when live-checked (70 live-verified). Empty where not found.
- **Coordinates are not part of the institution deliverable**; they were used only in raw enrichment (and some implausible ones were flagged and excluded).
- **Verification:** 20 institutions independently cross-checked against web sources — all 20 matched; 30 more verified in the QA spot-check — all passed.

---

## 4. Career classes

- **20 classes, 162 chapters, 1,086 transcript cues.** Videos are embedded from public YouTube (`youtube_id`); nothing is hosted by Employment Star.
- Class titles, tracks, levels, prices (IDR; `0` = free), chapter summaries and class summaries were written for the catalogue in English and Indonesian.
- **Transcript cues:** where the video creator published timestamps in the video description they are used verbatim (`transcript_source = description`); otherwise a generic five-point navigation outline is used (`outline`). Real YouTube captions could not be fetched from the build network (YouTube's bot gate) — currently 0 caption-sourced rows. The format is ready (`transcript_cues.csv`) for real captions to be dropped in later without a code change.
- **Access rule:** first two chapters of every paid class are free; all chapters of free classes are open. Locked chapters carry no video id, transcript or content in the API response.

---

## 5. Candidate pool and employer accounts

- **200 anonymised candidate profiles** were generated deterministically at seed time (`seed/candidates.go`): names `Candidate 001`–`100`, handles `candidate-001`–`100`, emails `candidate.001@anon.staremployee.id`, resume modules built from the seeded companies, jobs and institutions. They are demo data — no real persons, no real contact details.
- **Employer HR accounts:** one per company, `hr.<company-slug>@staremployee.id` with a generated HR name, seeded by `seed/employers.go`. The demo password comes from `EMPLOYER_DEMO_PASSWORD`, falling back to the default in that file.

---

## 6. Localisation

- Every screen, seeded description, course summary and legal page exists in **English and Indonesian**.
- Both copies are **written and reviewed by the team**; machine translation was rejected. The Indonesian copy is written as Indonesian, not a literal word-for-word conversion of the English.
- Terminology follows `docs/glossary.md` (813 EN–ID terms shared across the product). Examples: _Pencapaian_ for milestone, _lowongan_ for job posting, _lamaran_ for application.
- The employer console and the job-seeker app both have the full EN/ID copy packs; the employer console language is stored per browser (`star-employer.locale`), the job-seeker locale is in the URL (`/en/...`, `/id/...`).

---

## 7. What was verified, and how

| Check                                                                                     | Result                                                              |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Data-expansion validator (counts, IDs, enums, refs, dedupe, provenance, CSV/JSON hygiene) | PASS with warnings — 0 FAIL                                         |
| Dealls URL spot-check                                                                     | 20/20 HTTP 200, title matched                                       |
| Tech in Asia / Kalibrr URL checks                                                         | sampled URLs verified HTTP 200                                      |
| Institution cross-check                                                                   | 20/20 matched; 30/30 QA spot-check passed                           |
| Company coordinates                                                                       | inside Indonesia, matching the listed city; 5 city-centre fallbacks |
| Live API after import                                                                     | 500 jobs, 200 companies, 300 institutions, 20 classes               |
| Duplicates                                                                                | none between batches or against the initial seed                    |

---

## 8. Where the audit trail lives

- `deliverables/data-expansion/README.md` — pack overview, import spec reference
- `deliverables/data-expansion/IMPORT-SPEC.md` — schema and import rules
- `deliverables/data-expansion/pipeline-a-notes.md`, `pipeline-b-notes.md` — per-source methods, selected rows, URL logs
- `deliverables/data-expansion/institutions-notes.md`, `institutions-verification-sample.md` — institution method and cross-checks
- `deliverables/data-expansion/validation-report.md` — independent QA run
- `deliverables/data-expansion/raw/` — raw dumps and collection/validation scripts
- `deliverables/career-classes-csv/README.md` — classes, chapters, transcripts and their sources
- `star-employee-api` `seed/` — the seed files actually loaded by the API
