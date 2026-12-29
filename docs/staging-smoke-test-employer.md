# Staging Smoke Test — Employer Console

Run this after every deploy of `star-employee-employer` to staging and before production. It checks the employer loop end to end in both languages against the API.

**Preconditions**

- Staging URL of the employer console loaded in a fresh browser profile
- Demo HR account available (`hr.<company-slug>@staremployee.id`); password from the API owner or `EMPLOYER_DEMO_PASSWORD`
- API reachable at the `VITE_API_BASE_URL` baked into the build and its CORS list includes the console origin
- A published position and at least one application for that position exist in the account (seeded data or created in step 6)

Mark each row **Pass / Fail**. A blocking failure stops the release.

| #   | Step                                                                     | Expected result                                                                                              | Pass/Fail |
| --- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | --------- |
| 1   | Open the console root (`/`)                                              | Redirects to `/workbench` (or `/login` when not signed in), no console errors                                |
| 2   | On `/login`, open the language toggle and pick Indonesian                | All login copy switches to Indonesian                                                                        |
| 3   | Sign in with the demo HR account                                         | Workbench loads; company chip, account menu and greeting show the company and user                           |
| 4   | Reload the page                                                          | Still signed in (session cookie); no login flash                                                             |
| 5   | Check the workbench                                                      | KPI cards, latest applications, upcoming interviews, 7-day volume and quick actions render with real numbers |
| 6   | Open **Positions** → **New position**, fill both EN and ID content, save | Position appears in **To be published** with a draft state                                                   |
| 7   | Publish that position                                                    | Moves to **Live**; success message; row shows refreshed date                                                 |
| 8   | Open a live position row preview                                         | Job-seeker preview opens with the content written in step 6                                                  |
| 9   | Take down the position, then duplicate a live one                        | Taken down returns to To be published; duplicate creates a new draft                                         |
| 10  | Open **Resumes** → **Direct applicants**, apply a filter and reset       | List filters and resets; counts and pagination match the API                                                 |
| 11  | Open a candidate résumé                                                  | Sections render; contact is masked until unlocked                                                            |
| 12  | Unlock a résumé                                                          | Contact (name, email, WhatsApp, address) and CV PDF reveal; points decrease by 1                             |
| 13  | Save the candidate and add an internal tag                               | State becomes Shortlisted; tag appears and can be removed                                                    |
| 14  | Mark another candidate **Not suitable**                                  | State becomes Not suitable                                                                                   |
| 15  | **Invite to interview** with a date, Online format and a meeting URL     | Invitation sends; candidate state becomes Interview invited; message preview matches what was sent           |
| 16  | Open **Interviews**                                                      | The interview from step 15 is listed with candidate, position, date, format and state                        |
| 17  | **Company profile**                                                      | Company details render; an edit is saved and visible after reload                                            |
| 18  | Open **Messages** (when available), send a message                       | Conversation/thread sends; the started chat is counted against the chat quota                                |
| 19  | Open **Membership** (when available)                                     | Plan, points balance, quotas, points packages and orders render                                              |
| 20  | Sign out from the account menu                                           | Session cleared; protected routes redirect to `/login`                                                       |
| 21  | Repeat steps 5, 9, 10 and 15 in Indonesian                               | All labels translated; no leftover English keys or missing strings                                           |

**API-level checks (optional, curl)**

| Check                                              | Expect                                                    |
| -------------------------------------------------- | --------------------------------------------------------- |
| `GET /employer/me` with a job-seeker session       | 403                                                       |
| `GET /employer/me` without a session               | 401                                                       |
| `GET /employer/workbench` with an employer session | KPI counts, latest applications and upcoming interviews   |
| `GET /employer/candidates?source=direct&state=all` | Paginated candidates for the employer's company only      |
| `GET /employer/candidates?source=recommended`      | Talent pool candidates with match data                    |
| `GET /employer/positions`                          | Positions for the employer's company, all states included |

**Result**

- Passed: \_\_\_ / 21
- Tester, date: \_\_\_\_\_\_\_\_\_\_
- Blocking defects found: \_\_\_ (each needs a recorded decision before release)
