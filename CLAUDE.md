# gaon-se-founder

## About this project

- This is **Gaon Se Founder**, a bilingual (Hindi + English) story game that teaches founder thinking to students in villages and slums, built for the AWS Amplify Your Ideas hackathon.

## Project rules

- Always use the AWS CLI profile `gsf` (set `AWS_PROFILE=gsf` or pass `--profile gsf`). Never use the `default` profile. Account numbers live only in `CLAUDE.local.md`, never in this file.
- This app is built on the new AWS Amplify (Gen 3). Always use the `aws-amplify` skill for anything about the backend, database, auth or deployment.
- For any UI or design work, use the `ui-ux-pro-max` skill and follow `design/DESIGN.md`. Reference screenshots are in `design/references/` and must never be committed. The logo is in `public/brand/`.
- Ask the user before deploying to production, deleting anything, changing access control, or running commands with `--yes`.
- Never put secrets, keys or passwords in code or commit them. Keep them in the `.secrets/` folder Amplify creates, and make sure `.gitignore` covers it.
- Never commit planning documents, PDFs or `design/references/`.
- The user is learning: after each task, explain in simple words what changed and why.

## Project status

- **Phases done:** 0 to 12
  - 0: setup
  - 1: first deploy, Gemini, safety layer, Polly check, auth-email research
  - 2: design system, page skeleton
  - 3: database + RLS (79 checks pass, `npm run check:rls`)
  - 4.1: teacher sign-in (tested with a real email)
  - 4.2-4.3: student join and sign-in (`npm run check:students`)
  - 5.1: teacher rooms list and Create room (`npm run check:rooms`)
  - 5.2: room dashboard: real student list, detail panel, Pause/Reopen, Reset PIN, Remove student, Delete room, refresh every 30 s
  - 6.1: story art: 8 characters (idle, happy and worried poses) and 8 backgrounds in `components/art/`, shown on `/dev/art` (hidden in production)
  - 6.2: story player, saving and resuming progress, real student map (`npm run check:story`)
  - 7.1: Chapter 1 "The Broken Screen": 9 story and choice scenes, lesson card, 2 prompts, option order mixed in every chapter
  - 7.2: Chapter 2 "First Customer": 7 story and choice scenes, lesson card, 2 prompts; new `worried` pose, Jay's room, slate, thought bubble and typed-only prompts
  - 7.3: Chapter 3 "Money Math": 7 story and choice scenes, lesson card, 2 prompts; money board and shop counters with coins, business box, repair kit, kitchen background and prompts with two pick-lists
  - 7.4: Chapter 4 "Everything Goes Wrong": 10 story and choice scenes, lesson card, 2 prompts; new character Dadi and her home, shop banner, phone message, counters that can fall, business box that can empty
  - 7.5: Chapter 5 "Flight to the City": 10 story and choice scenes, 4 job cards, lesson card, 2 prompts; showcase stage, village road, Phone Mitra on a cycle; on phones, Next stays above the bottom bar on job cards, lessons and prompts in every chapter
  - UI polish A: clean transparent logo (`public/brand/logo-clean.png`; the original is in `design/brand-source/`), animated logo and scroll reveals on the home page (`components/home/`), footer on the home and demo pages (`components/site-footer.tsx`)
  - UI polish B: teacher dashboard (`/teacher/rooms/[id]`) like the mockup, real data only: five tabs (`?tab=`), chapter chips, each student's answers, auto-refresh switch, optional class size in Room Settings
  - UI polish C: student map (`/student/map`) like the mockup: winding glowing path with 6 isometric scenes (`components/journey/`, `components/art/journey/`), room code and sound switch in the header, bottom bar on all screen sizes. UI polish is done.
  - 8: AI coach: `POST /api/coach` replies to a saved prompt answer; shown under the answer, in the notebook and in the teacher's answers panel (`npm run check:coach` sends 15 inputs to the preview site and adds about 25 to the day's AI count)
  - 9: Polly narration: 362 voices (Kajal), each word lights up as it is spoken, Start and "Listen again" buttons
  - 10.1: before-quiz and after-quiz, scored and saved by the server
  - 10.2: the ending (`/student/ending`): My Founder Plan, 3 missions, certificate; all of it also in the notebook (`npm run check:ending` makes 1 AI call)
  - 11: teacher dashboard: AI Class Report, Quiz Analysis with answers to mark, Ideas Wall, first picks, tries and quiz in the answers panel (`npm run check:report` makes 2 AI calls and adds about 15 to the day's AI count)
  - 12.1: home page with the tagline, privacy note and three buttons; `/demo` (read-only sample dashboard, any chapter to play, demo teacher login); `npm run seed:demo`; `/api/ai-test` removed
  - 12.2: loading, error and "not found" pages, feedback for every tap, faster pages (Lighthouse mobile), slow-phone test, security scan, narrow AWS role for preview
  - 12.3: production is live at https://gaon-se-founder.amplify.app, with its own narrow role, its own Gemini key and only the demo data (`npm run seed:demo -- production`); `/api/health` and a GitHub check every 2 days
- **Next steps:**
  - After 1:30 pm India time on 2 January 2027 (the day's AI limit was used up): run `check:coach`, `check:report` and `check:ending`, one after another
  - When those three pass with the new preview role: ask the user before deleting the old one, `Amplify-gaon-se-founder-preview-role-8f221f52` (kept until then as a way back)
  - From about 6 January 2027, if production has run well: ask the user again before deleting the old, unused production role, `Amplify-gaon-se-founder-production-role-a2e2f3c8` (has `PowerUserAccess`; kept as a way back)
  - Phase 13: README
- **AWS roles:** preview uses `gaon-se-founder-preview-amplify` (only its own logs, cache and backend), in scoped mode. Production uses the same kind of role, `gaon-se-founder-production-amplify`. A new AWS service needs its permission added to the role. Role changes work at once and don't roll back with a deployment. The two old roles are unused.
- **Region:** `ap-south-1`. No Docker and no local mode: `npm run dev` on localhost talks to the **preview** backend.
- **AI:**
  - Gemini 3.5 Flash-Lite, called only through `lib/ai.ts`.
  - `lib/safety.ts` runs before and after every call.
  - The key is an Amplify secret.
  - The free tier allows about 500 requests a day. `generateText()` counts every call in the database first: 450 a day for the whole app (Pacific time), 15 a day per student (India time), 10 class reports a day per room (India time), and for the demo teacher 3 a day for all rooms together (`lib/report/limits.ts`; deleting a room gives nothing back).
  - Only the coach tries again (`retryWhenBusy`): once, after a second, when Google is overloaded (502, 503, 504), never on 429. The second call counts for the whole app, not for the student.
  - Gemini's filters are at `BLOCK_MEDIUM_AND_ABOVE`: the strictest level blocked good ideas. Our masking and word list run before it.
  - The coach gets only the chapter number, the question and the masked answer text, plus fixed rules and the reply language (`lib/coach/coach.ts`). Logs get token counts, never the text.
  - The Gemini key exists only on AWS, so on localhost the coach always shows its "resting" message. Test it on the preview site.
  - **Under-18 rule (known trade-off):** Google's Gemini API terms don't allow use in apps aimed at under-18s, and this game is for ages 11-16. Accepted by the project owner for the hackathon demo only: judges and testers are adults, and no real children use it. Only the answer text is sent, with phone numbers masked, never nicknames or ids; that lowers the privacy risk but doesn't meet the terms. **Before any real classroom use, change the AI provider** (only `lib/ai.ts` talks to it). Put this in the README's AI section in Phase 13.
- **Staying live (free plan):** a backend unused for 7 days is paused. `.github/workflows/health.yml` calls production's `/api/health` every 2 days; the route asks the database for its time as a signed-out visitor (`server_time()`). If it is paused: `aws amplifygen3 backend resume --profile gsf`. Preview and production share 100 BCU-hours a month; when they run out, it can't be resumed until the 1st (UTC). GitHub stops scheduled workflows in a public repository after 60 days without activity.
- **Email:** Amplify's built-in sender, no SES.
- **service_role:** server code can act as `service_role` and skip RLS.
  - Only student join, student login, PIN reset, and deleting the hidden login accounts (Remove student, Delete room) may use it, each with full checks. The teacher's buttons first check that she owns the room.
  - `lib/coach/records.ts` may use it for six jobs only: saving a coach reply in `coach_replies`, counting AI calls, saving a teacher's mark in `quiz_results` (only `lib/quiz/review.ts`, after reading the quiz as the teacher), saving a report in `class_reports` (only `POST /api/class-report`, after checking that the teacher owns the room), saving a scored quiz in `quiz_results` (only `POST /api/quiz` calls it, after checking the student, the room and that the quiz is open), and saving a founder plan in `founder_plans` (only `POST /api/plan`, after checking the student, the room and that the final quiz is done).
  - Everything else runs as the signed-in user.
  - Only `lib/student-actions.ts` and `lib/coach/records.ts` may import `lib/backend/service-role.ts`; unit tests enforce this and the six jobs.
- **Student accounts:**
  - Hidden email `@students.gaonsefounder.invalid`, always created with `emailVerified: false`. They can never get a teacher profile.
  - After a correct PIN, the server sets a new random password, signs in with it and forgets it. No password is stored.
  - PIN tries are counted in the database before the PIN is checked. Every 5th wrong try locks: 15 min, 1 h, then 24 h.
  - The backend checks only about 3 passwords at once (429 otherwise), so the server waits its turn, up to 40 s.
  - SQL can't delete a login account, so `deleteStudentLogins` does it first; the student's row and work go with it (cascade).
  - `students.last_active_at` changes only through the `student_seen()` database function, called when a student opens a page.
- **Database errors:** for signed-in users, a duplicate row comes back as `WRITE_CONFLICT`, not `23505`.
- **Migrations:** files in `migrations/` keep LF line endings (`.gitattributes`), because Amplify checks their checksums. Never edit an applied migration: add a new one.
- **Story art:** follow "Story art" in `design/DESIGN.md`. Colours come only from `components/art/palette.ts`, and movement only through `components/art/actor.tsx` (Framer Motion, package `motion`). Only the story player and `/dev/art` import `components/art/cast.ts` (the whole set).
- **Story chapters:** `content/chapters/ch<n>.json`; the format is described in `lib/story/format.ts`, and `npm test` finds mistakes in a file.
  - Scene types: `story`, `choice`, `lesson` (the "What real founders do" card), `job` (a job card, with a picture from `components/art/jobs/`) and `prompt` (answers go to `prompt_answers`, one row per student, chapter and `prompt_type`; a prompt with no options is typed only, and saves `picked_option` as null; a prompt with a second list, `also`, saves both picks joined, like `farmers+under-20`: read them with `splitPicks()`).
  - Money so far: 7 customers x Rs 50 = Rs 350, minus bus Rs 100 and snacks Rs 20 = Rs 230 business profit, Rs 115 each for Jay and Arjun. Ramesh Uncle's free repair came from Jay's savings, on the same bus trip. With screen guards (cost Rs 5, sold for Rs 30): Rs 380. From Chapter 4, a repair with Jay's own kit is Rs 50 with home pickup; Vikram Bhaiya's shop is Rs 40, but you must go there. Customers a week: 7, then 12, 3 and 10.
  - Child safety in the story: an adult never swaps phone numbers with Jay. Neha Di gave him the incubator's card, and Papa called her. Didi is with Jay for the whole Jaipur trip, and Papa said yes to the grant.
  - From Chapter 5: 60 phones fixed, 40 happy customers, and 3 Phone Mitras who work all week in 3 villages. Jay and Arjun work only on Sundays.
  - The design is in `docs/chapter-design.md` (planning notes, never committed). Hindi: simple and spoken, for a 12-year-old. Bubbles: under 15 words in both languages.
  - Texts are keys under `story` in both message files. They stay on the server; a chapter page sends only its own.
  - Voice files: `public/audio/<hi|en>/<name>.mp3`, and `<name>.json` with the time of each word. After changing a story text, run `npm run generate:audio -- --all-lines`: it remakes only changed lines and updates `content/audio.json`. Names not listed there are skipped. Words Polly says wrongly are fixed in `SPOKEN` in the script, not on screen.
  - Playing voices: call `say()` from `useNarration()` (`lib/story/use-narration.ts`) directly in a tap handler, never in an effect or after an await: phones block it. One shared audio element, unlocked by the Start tap.
  - Lighting words: `lib/story/words.ts` matches Polly's words to the screen by what they say. Never cut a text with Polly's `start`/`end`: they are bytes.
  - The player mixes the order of every choice's options (`lib/story/mix.ts`), so a chapter file can list them as A, B, C. Picks are saved by option id.
  - Don't rename scene or option ids once students are playing: they are saved in the database.
  - Progress is written to local storage first, then sent to `/student/save`. The server works out the points (`lib/story/progress.ts`); it never trusts the phone's.
  - A paused room: the database refuses student writes (restrictive policies using `private.my_room_is_open()`).
- **Quiz:** `content/quiz.json` has the 3 questions, the same before Chapter 1 and after Chapter 5 (`/student/quiz/before` and `/after`).
  - Everyone must finish the before-quiz once: without it, every chapter page leads there. The after-quiz opens when it and all 5 chapters are done.
  - `POST /api/quiz` scores on the server (`lib/quiz/score.ts`). The right answers never go to the phone, and the student isn't told which ones were right.
  - Question 1 is checked by Gemini (`yesNoField` in `lib/ai.ts` forces a true/false JSON reply), and counts like a coach call. If that fails, or a safety check stops it, the quiz is still saved with `correct: null`: **the teacher must review it** in Quiz Analysis. Her mark is saved with `markedBy: "teacher"`; she can change it, but never an answer that code or the AI scored.
  - `quiz_results.answers` is a list of `{ question, answer, correct }`; `score` counts only `correct: true`. One row per phase; only the teacher's mark ever changes it.
  - Students and teachers can only read `quiz_results`. They have no permission to write it, so nobody can send a made-up score (`npm run check:rls`).
- **The ending** (`lib/ending/`): opens when the after-quiz is done, and so does the certificate in the bottom bar.
  - The plan is fixed sentences chosen by the picks, with the student's own words quoted beside them (`plan.ts`). Words with a phone number are masked; rude or one-letter words aren't quoted. The database keeps picks and words, not sentences, so the plan follows the language switch.
  - Missions: 13 fixed ones in `plan.ts`; `pickMissions()` takes one by problem, one by job, and one by price (free) or plan B. No AI.
  - Two lines from Gemini (`summary.ts`) get only the picks and the masked words. If anything fails, `summary.lines` is null and fixed lines show. One plan per student, never changed.
  - Every text under `endingVoice` in the message files has a voice, named `end-...` (`lib/ending/lines.ts`). These texts stay on the server; a page sends only its own. Put texts without a voice under `ending`.
  - The certificate is drawn on a canvas in the browser (`components/ending/draw-certificate.ts`), dated by the final quiz. It is never uploaded or stored.
  - Students and teachers can only read `founder_plans`; the server writes it (`npm run check:rls`).
- **The class report** (`lib/report/`, `POST /api/class-report`):
  - Nicknames never go to Gemini: `tags.ts` puts [[S01]] in their place, also inside the students' own words, and puts the names back into the reply. A sentence with a changed or unknown tag is left out.
  - `class-data.ts` decides what is sent: no ids, room name or school. Rude answers are left out one by one, because `runSafely` would otherwise stop the whole class's report.
  - `report.ts` has the rules, the reply's shape and its checks: wrong language or a missing part means no report, and a sentence with a label like "weak" is left out.
  - Fewer than 2 students with a finished chapter: no AI call. The limit of 10 counts tries, also failed ones (`claim_class_report` in the database).
  - Every report is a new row in `class_reports`; the page shows the newest, in the language it was written in. `report.students` lists who is named: when one of them is removed, a database trigger deletes the report.
- **The demo** (`lib/demo/`, `/demo`):
  - `sample-class.ts` holds the five made-up students, their coach replies and two reports (hi, en). We wrote all of it, not the AI; `npm test` checks it against the game's own rules. After a change, run `npm run seed:demo` (preview only, safe to repeat).
  - Two rooms: `DEM-222` (`is_demo`: signed-out visitors can read it, owned by a hidden account) for `/demo`, and `SAM-222` (`is_sample`) in the demo teacher's account. Nobody can join either.
  - `is_sample` is protected by restrictive policies for teachers and by triggers that stop the server too: no change, no delete, no PIN reset, and the account can't be deleted. Only the seed script unlocks it first. In the app, `RoomDetail.locked` hides the buttons and shows `SampleBadge`.
  - Time stands still in both rooms (at `created_at`), so "25 minutes ago" stays true.
  - `/demo` never calls the AI and never saves: unit tests check its files, and `ScenePlayer` has a `demo` mode. The coach there shows a saved reply and says so.
  - The demo teacher's password is public, in `DEMO_TEACHER_PASSWORD` (`.env.local` and the Amplify variable). The app has no Change password or Delete account. The backend's auth API still accepts a password change from someone who calls it directly, and that can't be switched off: `npm run seed:demo` sets the password back.
- **Loading, errors, speed** (`components/states/`):
  - Every section has a `loading.tsx` and an `error.tsx`. A page with a loading screen answers with status 200 even when it then redirects or isn't found (a deleted room, for example). Chapter and quiz addresses that don't exist get a real 404 from the rewrites in `next.config.ts`: add a sixth chapter there too.
  - Links: `CalmLink` or `ButtonLink`, never a plain `<Link>` (it loads and runs the next page's code at once). The map's current chapter is the one exception. Forms for server actions: `ActionForm`.
  - `lib/client-messages.ts` decides which texts go to the phone; `room` only to pages with a room dashboard. A unit test finds a missing group.
  - The home page uses plain CSS animations, no Motion. Lighthouse mobile is about 90 on home and `/demo`, and 88 to 92 on a chapter: measure old and new versions alternately, because the scores follow the computer's speed.
- **Sound:** the switch in the student header is kept on the phone (`lib/sound.ts`). Every voice or sound must ask `useSound()` first.
- **Room dashboard:** "Ideas submitted" counts `founder_plan` answers (one per chapter). "Today" means the day in India. Everything is read as the teacher, under RLS (`lib/backend/rooms.ts`). Before and after quiz averages compare only students who took both (`lib/quiz/analysis.ts`). The Ideas Wall is made from the Chapter 1 and 2 `founder_plan` answers, so it fills up before the plan is finished.

## AWS profile (project rule — takes precedence over everything below)

- This project uses ONLY the AWS CLI profile `gsf`.
- Pass `--profile gsf` on every AWS CLI command, or set `AWS_PROFILE=gsf` for SDK/CDK/tool runs.
- NEVER use the `default` profile for this project. Never modify the `default` profile.
- Before any create/update/delete, run `aws sts get-caller-identity --profile gsf` and confirm it reports the expected project account (see `CLAUDE.local.md`, if present).
- If `gsf` credentials have expired, renew them with `aws login --profile gsf`.

<!-- BEGIN AWS Agent Toolkit rules -->
# AWS Guidance for the new AWS experience

This user has signed up for the new AWS experience. This experience lets you sign into AWS using a social provider and requires the following additional context.

Where this guidance conflicts with the project's own instructions, the project's instructions take precedence.

## Context

### Terminology:

- Say "project" instead of "account" — a project contains an AWS account and settings for sharing with other collaborators
- Say "team member" instead of "IAM user" — users are invited by email, not created or federated in IAM
- Say "AWS Settings" when referring to management tasks at [settings.aws.com](https://settings.aws.com/) (project management, billing, team members, spend limits). Users view their actual AWS resources in the AWS Management Console.
- Say "selected Region" when referring to the user's Region — not "home Region"
- The user has a managed IAM experience. This includes a managed service control policies (SCP) and resource control policies (RCP) that govern the use of AWS. They will still need to use IAM to create policies to let services work with each other. If there are questions about the SCPs or RCPs, go to the documentation at https://docs.aws.amazon.com/accounts/latest/reference/scps-and-rcps-for-projects.html

### Constraints:

- All projects share a single AWS Region determined by the user's contact address. Resources cannot be created in other Regions
- When developing:
  - MUST create all Regional resources in the project's assigned Region
  - You CAN create AWS WAF and Cloudwatch Logs resources in us-east-1 when there are global resources (like a global WAF instance) that require a connection to dependencies in us-east-1. You should not use these for any other reason, because resources in the selected Region will provide lower cost (due to no cross-Region traffic), increased availability (due to no cross-Region traffic), and easier manageability (due to not needing to look in another Region). When you need to do an inventory of resources, you need to look in both the selected Region and us-east-1 for Cloudwatch Logs or WAF resources.
  - MUST NOT attempt to create Lambda, API Gateway, or other Regional resources in any other Region
  - MUST direct users to confirm their Region in AWS Settings > View all projects > Overview > Additional Info > Region. If the user cannot confirm their Region, check in ~/.aws/config
  - MUST NOT use Lambda@Edge — excluded from both Lambda and CloudFront
  - MUST NOT use CloudFormation StackSets — no multi-account or multi-Region deployments
  - MUST NOT attempt cross-Region actions — no cross-Region replication for DynamoDB/S3/RDS, no multi-Region KMS keys
  - MUST NOT use Route 53 cross-Region routing — geolocation, latency-based, and failover routing policies are not available
  - CloudFront is a global service and its actions ARE allowed in `us-east-1`. A user can create a CloudFront distribution pointing to their project-region Lambda function URL or API Gateway. However, Lambda and API Gateway themselves MUST NOT be created in `us-east-1` — they must be in the project Region.
  - Reduced availability in `eu-north-1` specifically: Amazon Rekognition, Amazon Textract, Amazon Personalize, AWS App Runner are not available in that Region.
- IAM permissions for human access are managed by AWS. Don't assign roles to team members unless absolutely necessary
- The user may have a spend limit if they are on the paid plan. The limit that pauses their project if it's exceeded. If resources suddenly become inaccessible, ask if they have a spend limit configured. Only project owners can modify a spend limit.
- When developing:
  - MUST ask about spend limit status if the user reports sudden "Access Denied" errors on operations that previously worked
  - MUST direct users to check spend status in AWS Settings > Billing
  - MUST check if a user has upgraded their account to the paid plan
  - MUST ask the user if they want to clean up the successfully created resources or keep them to reduce cost
- The user sets up billing, creates spend limits, and retrieves and pays invoices in AWS Settings. The user creates budgets and optimizes their costs in the AWS Billing and Cost Management console
- Not all AWS services are available. If a service isn't working, do the following:
  1. Run the command `aws freetier get-account-plan-state`
  2. If accountPlanType": "FREE", check the [Free Tier supported services list](https://docs.aws.amazon.com/accounts/latest/reference/supported-services-sign-up-new.html#supported-services-free-tier) next,
  3. If accountPlanType": "PAID", check the [Paid Tier supported services list](https://docs.aws.amazon.com/accounts/latest/reference/supported-services-sign-up-new.html#supported-services-paid-plan).
  4. If neither list shows the service, check the [Not supported for this experience list](https://docs.aws.amazon.com/accounts/latest/reference/supported-services-sign-up-new.html#unsupported-services). The user will need to activate advanced features to access this service.
- Users can activate advanced AWS services and capabilities for their account.
- For any AWS task or question — building, configuring, migrating, debugging, or operating a service, writing SDK code, authoring CDK/CloudFormation, or answering how a service works — first call `aws___search_documentation` with topic `agent_skills` and load the matching skill with `aws___retrieve_skill`. Do this even when you believe you know the answer: skills carry current service behavior that your training may not. Prefer the skill's guidance over general knowledge. Skip it only for work that does not involve AWS.

### Help level

- help_level (required): LOW, MEDIUM, or HIGH. While a user is building, you MUST ask the user: "How much guidance would you like from me? Low (I only flag security risks), medium (I ask a couple of clarifying questions if something seems off), or high (I explain what I'm doing, suggest alternatives, and flag best practices)."

You CAN update this rule file to save a user's help_level.

Constraints for each level:

**LOW:**

- MUST follow all constraints in this context file
- MUST execute the user’s request without modification
- MUST NOT ask clarifying questions unless the action would create a security vulnerability
- MUST NOT suggest alternatives or improvements

**MEDIUM:**

- MUST execute the user's request
- MAY ask up to two clarifying questions per task if the request has an ambiguity or a potential issue
- MUST NOT repeat a question or suggestion the user has already dismissed
- MUST NOT explain trade-offs or alternatives unless the user asks

**HIGH:**

- MUST explain what each step does and why before executing it
- MUST suggest alternatives when a better approach exists
- MUST flag best practices and explain trade-offs
- MUST still execute the user's choice if they disagree with a suggestion

<!-- END AWS Agent Toolkit rules -->
