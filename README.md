# Calisthenics Ladder

A lightweight, mobile-friendly community tracker for strength, calisthenics skills and personal progress. No paid services or AI are needed for the scoring engine.

## MVP

- Supabase email/password account creation, email confirmation, sign-in, password reset and sign-out
- Private athlete-specific assessment and body-measurement history, optional smart-scale readings and automatically calculated body composition matrix
- Deterministic Calisthenics Index (CI) and qualification gates
- Monthly trends; multiple dated records are allowed, and the latest per calendar month feeds charts
- Skill readiness and progression suggestions
- Opt-in community leaderboard, overall and month-over-month improvement; results are self-reported

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
npm test
npm run build
```

Without Supabase variables the app runs in clearly labeled local-only demo mode. Demo data is never submitted to the shared leaderboard.

## Connect the database and live accounts

1. Create a fresh Supabase project.
2. Open the SQL Editor and run [supabase/schema.sql](supabase/schema.sql) once. It creates three tables, RLS policies and a narrow opt-in leaderboard view. Use a new project, not a production database. Then run [supabase/upgrade_body_composition.sql](supabase/upgrade_body_composition.sql) once.
3. Under Authentication, enable email/password sign-up. Keep email confirmation enabled. Configure the website URL and allowed redirects to your local development URL and production domain. Set up custom SMTP before inviting gym members: Supabase’s built-in mail service is restricted to project-team addresses. See https://supabase.com/docs/guides/auth/auth-smtp.
4. Set the environment variables in `.env.local` (copy `.env.example`):
   - `VITE_SUPABASE_URL` — Project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — publishable/anon key only
5. Restart the dev server. Create two test accounts and confirm both email addresses. Log different assessments, opt in, and verify each sees the other's score without seeing private measurements.
6. For Vercel, import the GitHub repository as a Vite project (`npm run build`, output `dist`). Set the same two environment variables in the host dashboard, then add the deployed domain to the Supabase Auth settings. Use deployment defaults; no server-side secret key is needed.

### Upgrade an existing installation

Run [supabase/upgrade_body_composition.sql](supabase/upgrade_body_composition.sql) once in the existing project's SQL Editor **before** deploying the updated frontend. Do not re-run the initial schema. The upgrade preserves existing measurements and row-level ownership policies, extends weight precision to 0.01 kg, and adds optional height, muscle percentage and scale fields. It changes the existing non-empty-record constraint to permit a scale-only record. Verify the migration before merging the frontend.

In Progress → Tests & body → Log assessment → Body measurements, users can enter any combination of tape and scale readings, including height, weight, BMI, body fat, total muscle mass or total muscle percentage, water, visceral fat, bone mass, BMR, protein, subcutaneous fat and fat level. BMI is calculated as weight / height² when both inputs are present. Total muscle percentage is calculated from mass / weight × 100, or mass from percentage × weight / 100. Only total muscle readings are comparable here, not skeletal-only muscle percentage.

**Composition Matrix v1** is an independent, descriptive visualization, not a diagnostic scale or a device's proprietary classifier. Rows are body fat percentage (<20, 20–<30, ≥30), and columns are total muscle mass index (BMI × total muscle percentage / 100 = muscle mass / height²; <16, 16–<22, ≥22 kg/m²). These are provisional display bins, not validated norms, health targets, or age/sex-adjusted cutoffs. The matrix automatically highlights the applicable intersection using a complete same-date reading. No manual body type field is stored. Missing or inconsistent required values produce no classification. The dashboard shows the most recent complete classification and its date separately from the latest scale reading. Historical categories are calculated from the stored readings under v1. Progress charts show the latest available value of each metric per month, and history shows every dated check-in. No body measurements or classifications affect the CI or leaderboard.

Never put database passwords, service-role keys or personal data in this public repository. Client connectivity uses the publishable key with RLS; the database calculates leaderboard points from assessment rows, not a score sent by the client.

## CI 1.1 — provisional scoring

Four push movements contribute 30%, two pull movements 30%, skills 40%. Seven core skills are averaged as before. Three optional advanced skills each contribute up to 10 extra percentage points to the skills component (handstand push-ups: 5 reps; one-arm pull-ups: 3 reps; one-arm handstand hold: 10 sec); the component remains capped at 100%. Untested advanced skills add zero without reducing the core score. Each metric is divided by its provisional maximum anchor and capped at 100%. Category scores are averaged, weighted and rounded. The qualification gate then caps the final CI.

| Metric | 100% anchor |
| --- | ---: |
| Push-ups | 50 reps |
| Dips | 25 reps |
| Diamond push-ups | 30 reps |
| Bike push-ups | 25 reps |
| Pull-ups / chin-ups | 20 reps each |
| Handstand | 45 sec |
| Muscle-up | 5 reps |
| Front / back lever | 20 sec each |
| L-sit | 30 sec |
| Human flag | 15 sec |
| Planche | 10 sec |

Qualification gates use strict full-position skill milestones: handstand 15 s, muscle-up 1 rep, front/back lever 5 s, L-sit 15 s, human flag 5 s, planche 3 s. Count distinct achieved milestones, not attempts.

| Level | CI range | Gate |
| --- | --- | --- |
| Beginner | 0–24 | No gate |
| Novice | 25–44 | 5 push-ups, 1 pull-up, 1 dip |
| Intermediate | 45–64 | 15 push-ups, 5 pull-ups, 5 dips; 10 s handstand or L-sit, or one full skill milestone |
| Advanced | 65–74 | 25 push-ups, 8 pull-ups, 10 dips, two skill milestones |
| Expert | 75–89 | 35 push-ups, 12 pull-ups, 15 dips, three skill milestones |
| Elite | 90–100 | 45 push-ups, 18 pull-ups, 22 dips, five skill milestones, plus a 10 s front lever or 5 s planche |

The score is the lesser of the weighted raw score and the highest qualified range ceiling. The actual level is the range the final score falls into. Body measurements are excluded from ranking. The client and database implement the same rules; this is a startup scoring model, not validated athletic standards. The SQL function keeps its original name for compatibility; its formula is updated to CI 1.1.

## Assessment rules

Use consistent strict form and stop at technical failure rather than forced repetitions. Log zero for unmastered or unavailable skills. Skill durations are full-position holds, not tuck progressions. Athletes can record tests over several sessions and enter a dated summary. Body measurements are optional and private; log circumferences rather than diameters.

The leaderboard shows only display names, CI, level, last test date and score improvement for athletes who opt in. Improvement requires the latest assessment per calendar month in two consecutive months; the monthly leaderboard displays current-month results only. Data and rankings are self-reported, not video-verified. No weight-loss goals or body rankings are included.

## Tests and scope

`npm test` checks scoring limits, gating, progressions, monthly aggregation and the SQL schema in an embedded PostgreSQL instance (mock Auth identity, two-account RLS isolation, score calculation and leaderboard opt-in). Real email confirmation and hosted Supabase authentication still require a live project for final verification. Skill prerequisites are suggestions, not clinical or coaching standards. The MVP deliberately excludes payments, public profiles, social feeds and admin tooling.




## Training check-ins
Before deploying the Training tab, run [supabase/upgrade_training_sessions.sql](supabase/upgrade_training_sessions.sql) in the existing Supabase project's SQL Editor (or after the base schema when setting up a fresh project). It adds a private, per-athlete, per-date workout log without modifying assessments, measurements, or leaderboard scoring. It can be run again safely.

Training lets athletes select today's date or any past date, add exercises with optional sets/reps/time details, check each completed exercise, and reuse the exercise list from a recorded workout (prefer the same weekday). Reused items start unchecked. Each change saves automatically. A green calendar day means a non-empty workout checklist is fully checked, partial sessions are amber, and unlogged days stay neutral. Saturday/Monday/Wednesday are visual schedule hints only; any day can be logged. For past workouts, enter the actual session and use “Mark all done” only if everything listed was completed. No history is invented or automatically checked. Demo uses independent browser-local storage.

Each exercise has a category (Push, Pull, Legs, Core or Other), optional primary focus and optional sets; an exercise can be edited and reused across sessions. The Training tab displays a 28-day category and exercise history. Coverage counts only completed entries and distinct dates; recorded sets are shown when available, not inferred from free text. After at least three logged training days, a category is flagged if it has zero days or fewer than half the days of the most frequently logged primary category (when that category has at least two days). This is a transparent coverage heuristic, not a recommendation to train all categories equally, a muscle-load estimate or a coaching assessment. Push/pull ability uses the existing CI component scores. Optional controlled squat repetitions and front plank seconds are independent legs/core endurance benchmarks (provisional anchors 50 reps and 120 seconds), excluded from CI and the leaderboard. Missing tests stay unassessed; the most recent actual test is retained separately for each benchmark.

## Training programs (manager-authored)
Run `supabase/upgrade_lower_chest.sql` once after the aerobic category upgrade, so program managers can save exercises with the Lower chest focus. It can be run again safely.

Run `supabase/upgrade_programs.sql` after the training sessions upgrade, before deploying this UI. It creates private program-manager memberships and level-specific template records. Only an administrator can assign the verified account UUID to `public.program_managers`. Do not use display name or user-editable metadata as role authorization. Signed-in athletes can see published templates only; drafts and editing require membership. No group messages or personal data are included in this repository.

Program managers create original session themes and level variants, or import a private JSON file with `{"format":"calisthenics-ladder-programs-v1","sessions":[...]}` shaped as `ProgramTemplate` in src/programs.ts. Imports create drafts; duplicate IDs are skipped, not overwritten. Review ambiguous exercise names and targets, rather than guessing. Edit and publish variants independently. The exercise library is derived from available templates. The latest CI suggests a starting level; users may select other levels, and the CI is not a safety clearance. No templates auto-log attendance or actual results. Choosing a published template loads planned targets into the personal training checklist with actual sets/details blank and all checkboxes unchecked; the user confirms the date and logs only completed work. 

### First-sign-in assessment

Before merging/deploying the onboarding frontend, run `supabase/upgrade_onboarding.sql` in the Supabase SQL Editor after the body composition and training sessions upgrades. The migration adds private onboarding preferences and a completion marker, defaults **new** profiles to leaderboard sharing, and leaves existing privacy choices unchanged. The authenticated, RLS-respecting `complete_onboarding` function saves the baseline assessment, weight (without overwriting other same-day body measurements), and profile in one transaction. It rejects repeat submissions and invalid fields.

New athletes without a recorded assessment see a guided profile, strength, and skills wizard upon their first authenticated visit. Their actual CI and level use the existing scoring formula; legs and core remain optional separate benchmarks. They then see the adjacent CI target and skill milestone, with a level-filtered program library if requested. Existing athletes with assessments keep their current dashboard. New athletes can opt out of the leaderboard during onboarding or later under Profile.


### Skills Roadmap

The five main tabs are Home, Train, Progress, Ranks and Profile. Profile centralizes editable display name, optional private date of birth (age calculated automatically), training start date, target level, program preference and leaderboard visibility. Body measurements retain their individual record dates and link to the existing check-in editor; strength and skill tests retain their assessment date and CI calculation. Account settings use the existing Supabase Auth email-change and password-reset flows. Demo profile changes remain local and cannot publish a leaderboard entry. Sign out is in the hamburger menu (outside the main app, the onboarding and loading/error screens retain an exit action). For date of birth, apply `supabase/upgrade_profile_birth_date.sql` after the advanced-skills upgrade and before deploying this client. Age is optional, editable/clearable in Profile, and not used in CI, skill recommendations or public rankings. Existing athletes keep a blank birth date unless they enter it.

Home includes a combined skills journey from frog hold through all ten tracked skills to the aspirational two-finger planche. It uses the same strict full-skill milestones as the detailed roadmaps, shows assessment and completed-training evidence, and highlights a suggested focus and other unrecorded skills. The sequence is illustrative, not a required order; the frog hold is a starting drill, not one of the ten skill unlocks. Two-finger planche is not scored or prescribed. Tap a tracked skill to open its individual roadmap. The one-arm handstand hold retains its existing seconds-based assessment key and legacy exercise aliases.

Under Progress → Skills Roadmap, athletes can review the next suggested skill or choose any of the ten skill tracks (L-sit, handstand, muscle-up, back lever, front lever, human flag, planche, handstand push-up, one-arm pull-up, one-arm handstand hold). The latest assessment determines the current CI level; explicitly logged best clean sets and holds also update roadmap strength gaps, recommendations and skill unlocks without changing CI. The recommendation favors the front lever after L-sit, handstand and back lever are established. Progressions include suggested quality benchmarks and a four-week review block, with working sets scaled below reported maxima or replaced by assisted exercises when strength is low. Skill-specific drills and optional weighted targets are coaching suggestions, not automatically verified by training totals. A suggested session can be added to the existing Training check-in after confirmation; completion alone does not mark a skill unlocked. Record the actual result or retest to update the roadmap. Apply supabase/upgrade_advanced_skills.sql after the onboarding upgrade before deployment. Advanced skills are optional and use the existing per-athlete row policies. For one-arm skills the test records the best side; practice both sides.

### Skill milestones from training

The header's three-line menu opens every existing screen directly, without adding bottom tabs. Each roadmap skill has its own illustrative athlete image. The four checkpoints per skill and supporting drill goals recognize precise exercise names and explicit best-set repetitions or continuous hold seconds in the existing private training-session JSON. Bilateral milestones require both sides and use the weaker result. Completed practice sessions appear even without a verified result. A recorded one-set repetition total may serve as a legacy best set; multiple-set totals, planned volume, missing quantities, unchecked exercises and free-text notes cannot satisfy a checkpoint. Checked full-skill performance may unlock the roadmap without changing CI (assessment-based). Results follow edits, clearing, unchecking and deletion; reused sessions reset actual results. Log a specific checkpoint directly from Skills Roadmap, or open Train → Add exercise, search for any roadmap drill or skill (in English or Arabic), select the matching exercise, and record its best set or continuous hold. Search covers all categories even when the browse filters are narrowed. The same search is available in the exercise library and program editor. No new database table or columns are needed.

### Exercise name consistency

Exercise identities share one normalized key across the library, archived programs, training log, skill milestones, lifetime movement totals and monthly trends. Legacy pike/bike, hammer raise/curl, singular/plural and verified same-movement aliases resolve to one label. Assessment storage keeps the original pike_push_ups field for compatibility while displaying Bike push-ups. Distinct exercise variations and ambiguous alternatives are not combined. Training rows are never dropped or duplicated when names are normalized; historical totals are recomputed from checked actual results and saved entries retain their own IDs and performance data. Hammer curl is classified under Pull / Biceps.

Athlete Essentials places warm-up first: easy general movement, controlled dynamic mobility and low-effort rehearsal of the intended skill before harder work. The suggested 10–15 minutes is a flexible starting example, not a required timer or injury-prevention guarantee. The Home tip rotation includes the new pillar.

## English / Arabic and social sign-in

The language selector is available on the authentication, onboarding and signed-in screens. English remains the default; Arabic uses the browser-persisted preference, Arabic display text, RTL layout and Gregorian dates. Canonical movement names/IDs, program levels, numeric results, database rows and scoring rules are unchanged. Searches accept Arabic exercise/category names as well as English. User-supplied names, custom movements, historical notes and imported program content remain in their original language. Untranslated strings fall back to English.

Google is the only social sign-in method currently offered, using Supabase Auth OAuth. Apple and Facebook are intentionally not offered at this time. The sign-in and registration screens share the same social flow. The app checks the public Auth settings endpoint and only enables Google when reported as configured. It uses the existing Auth session and profile/onboarding flow; no database migration or new frontend secret is required.

### Activate Google (one-time administrative setup)

1. In the project's Supabase **Authentication → URL Configuration**, set the Site URL to the production HTTPS origin; add the exact production and any explicitly trusted preview/local origins used for testing to Redirect URLs.
2. In the Google Auth Platform console, register Calisthenics Ladder and set its authorized OAuth callback/return URL to the callback shown in Supabase (normally `https://<project-ref>.supabase.co/auth/v1/callback`).
3. In Supabase **Authentication → Sign In / Providers**, enable and configure Google using its client ID and server-side client secret. Do not place OAuth secrets or Supabase service-role keys in GitHub, Vite environment variables, or frontend code. See https://supabase.com/docs/guides/auth/social-sign-in/auth-google.
4. Complete any Google-required app verification/review and configure the audience to match the intended athletes.
5. Verify Google sign-in in a fresh private window on the deployed domain: first sign-up should create a profile and open onboarding; returning sign-in should load the same profile. Also test cancellation, existing email sign-in, password recovery, and language persistence. Supabase's verified-email identity linking rules govern whether a social login matches an existing account. Do not automatically merge athletes by name or unverified email.

For real OAuth end-to-end testing, the Google OAuth application and credentials must already be configured in Supabase. The Google button remains disabled until the server reports availability.

## App releases and What's New

The in-app Home → What's New page reads `src/releases.json`; the newest entry determines
the version displayed throughout the app. Version 0.1.0 records the actual initial
development history; 0.2.0 introduces the release page and consistent versioning.
Every user-facing feature, improvement or fix must ship with a new entry:
1. Prepend a release with the release date (Riyadh local date), a title in English and Arabic,
   and at least one categorized change in both languages. Retain the historic entries unchanged.
2. Bump `package.json` and the two root version fields in `package-lock.json`
   (e.g. `npm version minor --no-git-tag-version` for features or
   `npm version patch --no-git-tag-version` for fixes; major for breaking changes).
3. Run `npm run check:release`, `npm test` and `npm run build` before opening the PR.
   The release-history CI checks that app changes add a new version and release entry,
   and that earlier entries are preserved. Make the check required in the main branch
   rules to prevent an app update without release notes.
