# Staging Smoke Test

Run this after every deploy to staging and before production. It checks the job-seeker loop end to end in both languages.

**Preconditions**

- Staging URL loaded in a fresh browser profile
- Demo account credentials available (job seeker with a resume at or above 70% and at least one application)
- API reachable at the `VITE_API_BASE_URL` baked into the build

Mark each row **Pass / Fail**. A blocking failure stops the release.

| #   | Step                                                                                | Expected result                                                                           | Pass/Fail |
| --- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------- |
| 1   | Open `/en`                                                                          | Home loads, no console errors                                                             |           |
| 2   | Switch to Indonesian via the header                                                 | Page re-renders in Indonesian and the URL becomes `/id/...`                               |           |
| 3   | Reload the Indonesian page                                                          | Still Indonesian after refresh                                                            |           |
| 4   | Sign in at `/en/login` with the demo account                                        | Signed in; header shows the avatar menu                                                   |           |
| 5   | Open `/en/jobs`, apply one filter and change the sort                               | List filters and re-sorts; pagination works                                               |           |
| 6   | Open a job at `/en/jobs/<id>`                                                       | Salary, city, type, language, responsibilities, requirements, company card and map render |           |
| 7   | Open `/en/companies` and one company                                                | Company page loads with profile, map and open roles                                       |           |
| 8   | Open `/en/my-resume`                                                                | Completeness meter shows the demo account's percentage; all 11 modules listed             |           |
| 9   | Start an application from a job and submit it                                       | Confirmation shown; application appears at `/en/messages` in **Delivered**                |           |
| 10  | Repeat the same application                                                         | Rejected as a duplicate; no second application is created                                 |           |
| 11  | Check `/en/messages` → Application progress                                         | The new application is visible with its state and date                                    |           |
| 12  | Open Interviews tab and choose **Write review**                                     | Review form opens                                                                         |           |
| 13  | Submit a review with **Post anonymously** on                                        | Success; no author identity is shown in the payload or UI                                 |           |
| 14  | Open `/en/smart-matching`                                                           | Ranked list loads; reason chips render from profile data                                  |           |
| 15  | Open `/en/growth`                                                                   | Counts, weekly charts, timeline and badges render; no errors                              |           |
| 16  | Open `/en/career-classes`                                                           | 20 courses load; free and paid filters work                                               |           |
| 17  | Open a paid course                                                                  | First two chapters open; the rest show as locked; purchase button visible                 |           |
| 18  | Try to open a locked chapter directly                                               | Locked state shown; content is not accessible                                             |           |
| 19  | Open `/en/about`, `/en/terms`, `/en/privacy`, `/en/faq`, `/en/help`, `/en/partners` | All six render; the footer links work                                                     |           |
| 20  | Open `/en/u/<demo-handle>`                                                          | Public profile renders for a public handle                                                |           |
| 21  | Sign out                                                                            | Session cleared; protected routes redirect to login                                       |           |
| 22  | Repeat steps 5, 11, 15 and 16 in Indonesian                                         | All labels translated, no leftover English or missing keys                                |           |

**API-level checks (optional, curl)**

| Check                                                       | Expect                                                                                              |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `GET /courses`                                              | Returns 20 courses, mixed paid and free                                                             |
| `GET /courses/<paid-id>`                                    | Chapters carry `free_preview` and `locked`; locked chapters contain no `youtube_id` or `transcript` |
| `GET /courses/<paid-id>/chapters/<locked-order>/transcript` | 403                                                                                                 |
| `GET /courses/<paid-id>/access` without a session           | 401                                                                                                 |
| `GET /companies`                                            | Company list with `latitude`/`longitude` present                                                    |

**Result**

- Passed: \_\_\_ / 22
- Tester, date: \_\_\_\_\_\_\_\_\_\_
- Blocking defects found: \_\_\_ (each needs a recorded decision before release)
