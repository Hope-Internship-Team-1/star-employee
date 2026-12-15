# Employment Star — Job-Seeker User Manual (English)

For university students and recent graduates using Employment Star to find an internship or first role in Indonesia. Every screen exists in English and Indonesian; switch language from the header or by changing the locale in the address (`/en/...` or `/id/...`).

---

## 1. Creating an account

1. Open **Register** from the header.
2. Enter your email address. A verification code is sent to it.
3. Enter the code on the next step.
4. On the setup step, enter your full name and a password. Your account is created and you are signed in.

You can sign in later with your email and password, or with a one-time code sent to your email.

**Signing out**: open the avatar menu in the header and choose Log out.

---

## 2. Home

The home page shows:

- a search bar that jumps to the jobs list with your keyword applied,
- four quick actions — My Resume, Messages, Career Classes and Share Interview Experience,
- recommended jobs, the full job list link, and featured employers.

---

## 3. Browsing jobs

**Jobs** (`/en/jobs`) lists open roles. You can:

- filter by industry, province/city, employment type, working language and minimum salary,
- sort the list, and page through results,
- switch between card and list view,
- apply directly from a row or card.

Signed-in users also get a **Recommended** section driven by your job intention and work history.

### Job detail

Each job page shows salary range, city, type and working language, responsibilities, requirements, the company card with a map, and similar jobs. The Apply button sits on this page; if your resume is below the 70% threshold it is blocked and the missing modules are listed.

---

## 4. Companies

**Companies** lists verified employers with industry, city, size and open-role count. A company page shows the profile, its map, all open positions and a link to the full job list.

---

## 5. My Profile — the resume and the 70% rule

**My Resume** (`/en/my-resume`) holds everything an employer sees:

- **Job intention**: target positions, city, expected salary and job-seeking status.
- **11 scored resume modules** — personal information, education, work history, project experience, professional skills, honours, language proficiency, certificates, self-evaluation, internship experience, career plan.
- **A completeness meter**. Each filled module adds to the percentage.

**The 70% rule:** you cannot submit an application while resume completeness is below 70%. The Apply button stays blocked and the page names the modules that are still empty. This threshold is fixed by the product.

Also on this page:

- **Version history** — every save writes a version you can restore.
- **Upload CV** — imports a PDF CV into the resume modules.
- **Tools** — links to Smart matching, Growth record and Messages.
- **Public profile** — your profile is published at `/en/u/<your-handle>` when you make it public. Employers you have not applied to cannot see your resume.

---

## 6. Applying for a job

1. Open a job and choose **Apply**.
2. Pick which resume version to send.
3. Optionally add a message to the employer and attach a file (uploaded through the platform's attachment endpoint).
4. Submit. The application starts in the state **Delivered**.

You can apply to a given role once. A second attempt is rejected as a duplicate application. If your resume is below 70%, the submit is refused and you are sent back to the resume editor.

---

## 7. Messages

Messages (`/en/messages`) is a read-only notification inbox with three tabs:

| Tab                  | What it shows                                                                        |
| -------------------- | ------------------------------------------------------------------------------------ |
| Application progress | Every application with its current state and date                                    |
| Interviews           | Scheduled interviews — date, time, online or onsite — with a **Write review** button |
| System               | Platform notices                                                                     |

**Application states** are always one of four:

- **Delivered** — your application was sent.
- **Pending confirmation** — the employer has it and is reviewing.
- **Interview invited** — an interview has been scheduled.
- **Not suitable** — the employer decided not to proceed.

You can search all tabs and filter by state or interview format.

---

## 8. Sharing an interview experience

From the Interviews tab choose **Write review**, or open **Share Interview Experience** from the home quick actions or `/en/share-experience`.

The form asks for company, position, interview date, a 1–5 star rating, tags and free text. Turn on **Post anonymously** to hide your name and contact details from other readers. Reviews must describe your own interview and must not include other people's personal details.

---

## 9. Smart matching

Smart matching (`/en/smart-matching`) ranks open roles against your profile. Each recommendation carries reason chips explaining the match — role, city or salary — and opens the job or applies directly. Nothing you do here changes the order of the main job list.

---

## 10. Digital growth record

The growth record (`/en/growth`) records your progress:

- four totals — applications, interviews, invitations, courses finished,
- applications and interviews by week for the last four weeks,
- a timeline of application and interview events,
- achievement badges, some dated and some not yet available,
- your current resume completeness against the 70% gate.

Course completions and some badge dates appear once the related data exists; undated badges say so rather than showing an invented date.

---

## 11. Career classes

**Career classes** (`/en/career-classes`) lists courses with price, free or paid, and track filters.

- **Free courses** open every chapter.
- **Paid courses** open the **first two chapters free**; the rest stay locked until you purchase the course.

On a course page you see the chapter list with locked and unlocked chapters, price and purchase. Inside a lesson player (`/en/career-classes/<course>/<chapter>`) you can read lesson notes, the transcript and key takeaways, and mark a chapter complete.

---

## 12. Account settings

**Settings** (`/en/settings`) lets you change your profile photo, change your password, set your handle and control which notification emails you receive.

---

## 13. Legal and help pages

The footer links to six pages, in both languages:

- **About** — what Employment Star is.
- **Terms** — the rules for using the platform.
- **Privacy** — what data is collected and who can see your resume.
- **FAQ** — the most common questions (the 70% gate, visibility, courses, interview sharing, data use).
- **Help centre** — how to reach the team.
- **Partners** — universities and employers working with Employment Star.

---

## 14. Tips if something will not work

- **Apply is blocked** — check the completeness meter; you need 70% and the page lists the missing modules.
- **Duplicate application** — you already applied to that role; see Messages for its state.
- **A page shows "Profile not found"** — check the handle in the URL (`/en/u/<handle>`).
- **Language is wrong** — change the locale segment in the address or use the header switch.
