# Gaon Se Founder — Design System

**Version 1 · Step 2.0.** The single source of truth for how Gaon Se Founder looks and behaves.
Tokens live in `app/globals.css` (`@theme`); components live in `components/ui/`; every component
is shown on **`/dev/design`**.

## 1. Principles

1. **Built for a ₹7,000 Android phone on 3G.** One dark theme, system-light assets, no blur
   effects, no autoplay video, no heavy animation
   libraries (one exception: Framer Motion, its smallest part for story characters and `domAnimation` for the home page and the student's map). Every screen must work at **360 px**
   wide and stay usable on a slow network.
2. **Bilingual by default.** Every text exists in Hindi and English (`messages/hi.json`,
   `messages/en.json`, via next-intl); the **हिं / EN** toggle in the header picks one, remembered
   in the `NEXT_LOCALE` cookie (default Hindi). The wordmark always shows both. Hindi is never an
   afterthought: it gets its own font, its own line height, and enough width to wrap.
3. **Thumbs first.** Every tap target is **at least 48 × 48 px** with **8 px** between targets.
   Primary actions sit where a thumb reaches (bottom of the screen on phones).
4. **One loud thing per screen.** Only one gradient (primary) button per screen. Glow is a
   highlight for "what to do next", not decoration.
5. **Kind and clear.** Short words, real examples from village life (Ramesh Uncle's shop, a
   broken phone), never jargon. Errors say what happened and how to fix it.
6. **Original.** The visual language comes from our own logo and mockups. Third-party reference
   screenshots (00–09 in `design/references/`) inspired only mood and spacing: their text, logo,
   product names and graphics are never used.

### Where the style comes from

| Source | What we took |
|---|---|
| **Logo** (`public/brand/logo-clean.png`, transparent; the original is in `design/brand-source/`) | The palette: teal → indigo → violet → coral → magenta on near-black; isometric "village to skyline" staircase. |
| **Our mockups** ("sign in", "teacher dashboard", "student dashboard") | Layouts and components: dark navy surfaces, rounded cards with thin borders, teal active states, coral→magenta CTA, amber room-code highlight, bilingual labels, chapter chips, map-style student journey, bottom navigation. **Followed closely.** |
| **Reference screenshots 00–09** (another company) | Mood only: calm near-black canvas, 1 px hairline borders, small uppercase "eyebrow" labels with a coloured dot, big confident headings with muted continuation text, generous section spacing, isometric illustration as the hero idea. |

## 2. Colour

One **dark** theme (the logo and all mockups are dark). Colour is never the only signal: status
always pairs colour with an icon and/or text.

### 2.1 Surfaces and text

| Token | Hex | Use |
|---|---|---|
| `bg` | `#0B1120` | Page background |
| `surface` | `#121A2C` | Cards, header, panels |
| `surface-2` | `#1A2438` | Raised: table header, hovered row, inner panels |
| `surface-3` | `#222E46` | Pressed / hovered controls |
| `input` | `#0E1626` | Input fields (recessed) |
| `border` | `#2A3550` | Decorative hairlines (cards, dividers) |
| `border-strong` | `#64739A` | Control outlines (inputs, secondary buttons) — **3.69:1** on surface |
| `text` | `#F1F5F9` | Primary text — **15.8:1** on surface |
| `text-muted` | `#A7B1C4` | Secondary text — **7.2:1** on surface-2 |
| `text-subtle` | `#8692A8` | Captions, placeholders — **4.9:1** on surface-2 |
| `ink` | `#0B1120` | Text on bright fills (gradient button, teal fill) |

### 2.2 Brand (from the logo)

| Token | Hex | Contrast as text on `surface-2` | Use |
|---|---|---|---|
| `teal` | `#2DD4BF` | 8.3:1 | Active tab, links, focus ring, "Hindi" accent, progress start |
| `teal-soft` | `#5EEAD4` | — | Text on teal tint |
| `indigo` | `#818CF8` | 5.2:1 | Progress middle, secondary accents |
| `violet` | `#C084FC` | 5.9:1 | "Play now" highlight, AI features |
| `coral` | `#FF6B4A` | 6.0:1 (`coral-soft` `#FF7A59`) | CTA start, "after" values, energy |
| `magenta` | `#D946EF` | — | CTA end |
| `pink` | `#F472B6` | 5.9:1 | Celebration accents |
| `amber` | `#FBBF24` | 9.3:1 | Room code, pause/warning, points (★) |

**Gradients**

- `--gradient-cta`: `#FF6B4A → #D946EF` (primary button). **Text on it is `ink` (dark), 6.7:1 /
  5.5:1.** White text would only reach 2.8:1, so the mockup's white label is changed to dark for
  readability; the gradient itself is unchanged.
- `--gradient-brand`: `#2DD4BF → #818CF8 → #C084FC → #FF6B4A` (wordmark, progress fill, hero line).

### 2.3 Status

Each status has a text colour and a tint background (all ≥ 8.9:1).

| Status | Text / icon | Tint | Example |
|---|---|---|---|
| Success | `#4ADE80` | `#10291C` | "Completed ✓", "Open" |
| Warning | `#FBBF24` | `#2E2410` | "Paused", room code |
| Danger | `#FCA5A5` (solid `#F87171`) | `#301417` | Errors, "Remove student" |
| Info / active | `#5EEAD4` | `#12332F` | "Active now", selected chapter |
| AI | `#D8B4FE` | `#24183A` | AI report, AI feedback |

## 3. Typography

- **English: Inter.** **Hindi: Noto Sans Devanagari.** One font stack: `Inter, Noto Sans
  Devanagari, system-ui, sans-serif`; Inter has no Devanagari glyphs, so the browser draws Hindi
  with Noto automatically, even inside a mixed sentence.
- Loaded with `next/font/google` (self-hosted, `display: swap` for Inter, `optional` for Hindi so a late font never redraws the page; only the `latin` and `devanagari`
  subsets) — no request to Google from the student's phone.
- **Body text is 16 px minimum** on phones (never smaller for anything a student must read).
  12 px is allowed only for non-essential captions.
- **Hindi needs room:** text marked `lang="hi"` (or the `.hi` class) gets `line-height: 1.7`
  (English body uses 1.5). Never truncate Hindi; let it wrap.

| Role | Size / line height | Weight | Tailwind |
|---|---|---|---|
| Display (home hero) | 36 / 40 → 48 / 52 on `lg` | 700 | `text-4xl lg:text-5xl font-bold` |
| H1 page title | 30 / 36 | 700 | `text-3xl font-bold` |
| H2 section | 24 / 32 | 600 | `text-2xl font-semibold` |
| H3 card title | 18 / 28 | 600 | `text-lg font-semibold` |
| Body | 16 / 24 | 400 | `text-base` |
| Label / button | 16 / 24 | 600 | `text-base font-semibold` |
| Small / helper | 14 / 20 | 400 | `text-sm` |
| Eyebrow | 12 / 16, uppercase, `tracking-wider` | 600 | `text-xs font-semibold uppercase tracking-wider` |
| Numbers in stats/tables | tabular figures | 600–700 | `tabular-nums` |

**Language:** pages show one language at a time, from the message files (`useTranslations`);
never hard-code visible text. `<html lang>` follows the chosen language. The `<Bi en hi />`
"English / हिंदी" pattern is kept only for places that must show both at once (the design page,
and future bilingual hints such as the room-code card).

## 4. Spacing, layout and size

- **4 px grid** (Tailwind's default scale). Use 8 / 12 / 16 / 24 / 32 / 48 for most gaps.
- **Tap target token:** `--spacing-tap: 48px` → `h-tap`, `min-h-tap`, `size-tap`.
  Large CTA: 56 px (`h-14`).
- **Page gutters:** 16 px phone → 24 px `sm` → 32 px `lg`. Content max width: `max-w-6xl`
  (1152 px) for dashboards, `max-w-md` (448 px) for sign-in and single-task screens.
- **Section rhythm:** 24 px between cards, 32 px between sections on phones, 48–64 px on desktop.
- **Breakpoints (Tailwind defaults), mobile first:** base = phone (360–639), `sm` 640, `md` 768
  (tablet), `lg` 1024 (laptop: side-by-side panels), `xl` 1280.
- Use `min-h-dvh`, never `100vh` (mobile browser bars).

## 5. Shape, elevation and motion

| Token | Value | Use |
|---|---|---|
| `rounded-control` | 12 px | Buttons, inputs, chips, tabs |
| `rounded-card` | 16 px | Cards, table container, panels |
| `rounded-sheet` | 24 px | Sign-in card, bottom sheets, dialogs |
| `rounded-full` | — | Avatars, pills, toggles |

On a dark UI, black shadows barely show, so elevation = **lighter surface + hairline border**;
glow is reserved for emphasis.

| Token | Use |
|---|---|
| `shadow-card` | Default card: faint top highlight + soft drop shadow |
| `shadow-glow-teal` | Selected / "you are here" (active chapter, focused AI panel) |
| `shadow-glow-cta` | Primary button only |

**Motion:** 150 ms for press/hover colour changes, 200 ms for panels, `ease-out`; animate only
`opacity` and `transform` (story characters move longer: see "Story art"). Everything respects `prefers-reduced-motion` (animations off).
Exceptions on the home page (`components/home/`): the big logo floats slowly with a breathing glow and a
passing shine (it stops while off the screen), and sections and cards fade and slide in once (0.5 s, 0.1 s apart).
On the student's map (`components/journey/motion.tsx`): the current stop breathes and floats, and a small light
travels to it; both stop while off the screen. Stops slide in once, like the home page's cards.
Everything is visible without JavaScript: only content still below the screen is hidden before it slides in.
No parallax, no animated backgrounds, no `backdrop-filter` blur (slow on cheap phones).

## 6. Components

All live in `components/ui/` and are demonstrated on `/dev/design`.

### Buttons — `Button`
| Variant | Look | Use |
|---|---|---|
| `primary` | CTA gradient, **dark ink text**, glow | The one main action per screen ("Sign In / लॉगिन करें", "Play now / खेलें") |
| `secondary` | Transparent, `border-strong` outline, text | Second actions ("View Answers", "View Notebook") |
| `teal` | Teal tint, teal text | Positive secondary ("Create class") |
| `warning` | Amber outline + amber text | Reversible caution ("Pause Room / रूम रोकें") |
| `danger` | Red tint + red text | Destructive, always confirmed ("Remove student") |
| `ghost` | Text only, hover surface | Low-emphasis (Forgot password, toolbar) |

Sizes: `md` 48 px (default), `lg` 56 px (full-width mobile CTA). Icon-only buttons are 48 × 48
with an `aria-label`. Loading: spinner + "Saving… / सहेज रहे हैं…", button disabled.
Disabled: 45 % opacity, `cursor-not-allowed`, `disabled` attribute.

### Inputs — `TextField`, `PasswordField`, `Checkbox`
- Visible bilingual **label above** (never placeholder-only), 48 px tall, `input` background,
  `border-strong` outline, 12 px radius, optional leading icon.
- Helper text below in `text-subtle`; **error** below in danger colour with an icon, linked by
  `aria-describedby`, border turns danger.
- Focus: 2 px teal ring with offset (never removed).
- Correct mobile keyboards: `type="email"`, `inputMode="numeric"` for room codes and PINs,
  `autoComplete` set so password managers work; paste always allowed.
- Password field has a 48 px "Show / दिखाएँ" toggle.
- Checkbox: 24 px box inside a 48 px tap row; the whole label is clickable.

### Cards — `Card`, `StatCard`
- `Card`: `surface`, 1 px `border`, `rounded-card`, 16 px padding (24 px on `md`).
- `StatCard` (teacher dashboard): small label, big tabular number, small change line
  ("+3 joined today"), optional progress bar, a faint colour `tone` and an icon in a gradient tile. A number
  that doesn't exist yet is "—", never made up.
- Highlight card ("play now"): add `shadow-glow-teal`. The AI report panel uses `frame-ai`: a brand-gradient
  border with a soft glow, only for AI.

### Badges and chips — `Badge`, `ChapterChip`
- `Badge`: pill, tint background + status text + icon: Completed ✓, Locked 🔒, Open, Active now,
  Paused.
- `ChapterChip`: 48 px square-ish chip "Ch 1" with state — done (green check), in progress
  (coral mini-bar: scenes behind them), open (dashed, not started), locked (lock icon, muted), current (teal glow).

### Progress — `ProgressBar`
8 px track on `surface-3`, brand-gradient fill, label + percentage beside it, `role="progressbar"`
with `aria-valuenow`.

### Tables — `StudentTable`
- `md` and up: real `<table>`; `surface-2` header row; numbers right-aligned `tabular-nums`; the two row
  actions side by side, two words on two lines.
- Columns: student (avatar + nickname), five chapter chips, Founder Points, last active, View answers / Reset PIN.
  Tapping anywhere on a row opens the student's panel with their answers. Reset PIN always asks first.
- **Phones: the same data as a stacked card list** (one card per student). No horizontal scrolling.

### Dialogs — `Dialog`
- The browser's own `<dialog>` (focus stays inside, Esc closes). `rounded-sheet` box in the middle;
  with `panel`, a 448 px panel from the right (full screen on phones).
- Confirmation: says what is lost, Cancel first (it gets the focus), then the `danger` button.

### Footer — `SiteFooter` (home and demo)
- Logo and one line on the left, two link columns (each link 48 px tall), a hairline, the copyright line.
- At the very bottom the name in huge faint letters cut into thin lines, with brand colours only on
  the lowest lines. It is decoration (`aria-hidden`), one line on laptops and two on phones.

### Header — `AppHeader`
- Height 64 px, `surface` with bottom hairline, sticky.
- Left: logo mark (40 px) + wordmark "GAON SE FOUNDER" (gradient) with "गांव से फाउंडर" below.
- Right: language toggle "हिं / EN" (48 px), then context — teacher: teacher
  chip; student: avatar, nickname, room code and points, then the sound toggle (`lib/sound.ts`, kept on the phone).
- Teacher extras (desktop): class pill ("Class 8-B · Open") and amber **room code** pill with copy
  button. On phones these move into a row under the header.

### Navigation — `Tabs`, `BottomNav`
- `Tabs` (teacher sections, sign-in Teacher/Student switch): at least 48 px, active = teal text +
  teal underline (or teal-tinted segment), icons + labels; scroll-free (phones: one row of equal tabs,
  icon above a 12 px label). The open tab is in the address (`?tab=ideas`).
- `BottomNav` (student, all screen sizes): max 4 items — Map / नक्शा, Notebook / नोटबुक, Certificate /
  सर्टिफिकेट, Switch student; icon + label; active item teal with top indicator; a small lock on what is not open yet; respects
  the bottom safe area.

### Empty states — `EmptyState`
Centered in a card: simple line icon in a tinted circle, one-line title, one-line help, one action.
Always tell the user what to do next:
- Teacher, no students: "No students yet / अभी कोई छात्र नहीं" · "Share room code GSF-482 on the
  board" · [Copy room code].
- Student, no ideas: "Your notebook is empty / आपकी नोटबुक खाली है" · [Start Chapter 1].
- Network error: "No internet / इंटरनेट नहीं है" · "Your answers are saved on this phone" · [Try again].

## 7. Page layouts

Phones first; the `lg` note says what changes on a laptop.

### Home page (`/`)
1. Header (logo, language toggle, "Sign in").
2. Hero: eyebrow ("● FOR CLASSES 6–10 · कक्षा 6–10"), display heading "From your gaon to your
   first business", the tagline in teal ("Talent is everywhere. Exposure isn't."), the problem in two short
   lines, and three `lg` buttons: "I'm a Student" (primary), "I'm a Teacher" (secondary), "Try demo" (teal), in
   one row on `lg`. Logo illustration below the text on phones, right of it on `lg`.
3. "How it works" — 3 numbered cards (Play a story chapter → Answer in your words → Get your
   founder plan). 1 column → 3 columns on `lg`.
4. The 5-chapter journey as a vertical list of chapter chips with titles.
5. For teachers: 3 benefit cards (room code, live progress, AI class report).
6. Privacy card (green shield, two lines), then "Built on AWS Amplify".
7. Footer: bilingual tagline, links.

### Demo (`/demo`, `/demo/play`)
1. Two cards: Play as a student (primary; on `md` also the five chapters) and the demo teacher's login with copy buttons.
2. Below them the real dashboard, read-only.
- **"Sample data" label** (`SampleBadge`: amber pill with a flask) wherever made-up students appear: the room's top
  card (so above every tab), the student panel, the rooms list. A made-up report says "Sample report", never "by Gemini".
- While playing: an amber pill "Demo: nothing is saved", no bottom bar, and under the coach's words a line that says it is an example.

### Sign-in pages (`/sign-in`)
Follows the "sign in" mockup. Centered `rounded-sheet` card, `max-w-md`, full-bleed on phones.
Logo at top → language toggle top-right → segmented control **Teacher Login / Student Join** →
- **Teacher:** title "Teacher Sign In / शिक्षक लॉगिन", email, password (+ Forgot password link,
  48 px), "Remember me" checkbox, primary "Sign In / लॉगिन करें →", divider "OR / या", "New
  teacher? Create an account" link.
- **Student:** big 6-character **room code** field (`inputMode` text, uppercase, letter-spaced),
  name, 4-digit PIN (numeric), primary "Join class / क्लास से जुड़ें".
- Bottom hint chip pointing to the other mode.

### Teacher dashboard (`/teacher/rooms/[id]`)
Follows the "teacher dashboard" mockup, with real data only.
1. Top card: room name and status pill, amber room code, auto-refresh switch, and the room actions (Pause
   room = warning button, Reset student PIN, Refresh).
2. Tabs: Class Dashboard · AI Class Report · Ideas Wall · Quiz Analysis · Room Settings (details, class size, pause,
   delete). An empty tab says what will appear there. Ideas Wall: one card per student, tinted by the kind of
   problem. Quiz Analysis: horizontal bars, before = `chart-before` (indigo), after = `chart-after` (coral), always
   with a legend, the number at the bar's end and a table; don't change one chart colour without checking the pair.
3. 4 stat cards: Students joined ("6", or "6 / 32" if the teacher set the class size), Avg. chapter progress (bar), Business ideas submitted (the "founder plan"
   answers), Quiz improvement. 1 column (phone) → 2 (`sm`) → 4 (`lg`).
4. Main area: Student Progress table (cards on phones) **+** AI Class Report panel (violet/coral
   glow border; here only the summary and the themes, the rest is in its tab) — stacked on phones, 2/3 + 1/3 side by side on `lg`.
5. Status footer line ("● Connected").

### Student map (`/student/map`)
Follows the "student dashboard" mockup. Built in `components/journey/`.
1. Header: logo mark, avatar, nickname, room code, ★ points, language toggle, sound toggle. On phones the
   code stands without its label.
2. **Journey**: one winding path from START (bottom) through the 5 chapters to FINISH (top), stops in turns on
   the right and the left. The page opens at the student's stop. Each stop is an isometric scene
   (`components/art/journey/`), the chapter number and title, and its state:
   - *Completed:* green tick, "Completed", the points and a quiet "Play again".
   - *Current:* a breathing coral and magenta glow, and a card with a gradient border and the page's only big
     button (Play now, or Continue).
   - *Locked:* the scene darkened but not see-through, a lock, and "Unlocks after Chapter N".
   The path glows (teal to coral) up to the student's stop, and is dim and dashed after it. A small light
   travels along its last piece. The glow is made of wide, faint lines, not a blur filter.
   FINISH is the final quiz, then "Make plan"; it gets its tick when the plan is made, and a link back to it.
3. "My Founder Plan" card with a gradient border and "View Notebook".
4. Fixed `BottomNav` on every screen size; page content gets bottom padding so nothing hides behind it.

## Story art — `components/art/`

Original flat 2D SVG drawings as React components, one small file each, shown on `/dev/art`.
The style is approved. 9 characters: Jay, Didi, Papa, Ramesh Uncle, Salma Aunty, Arjun, Vikram Bhaiya,
Neha Di, Dadi, and a Phone Mitra on a cycle. 12 backgrounds: village home, market, rooftop, mela, mobile shop, city street, incubator,
Jay's room, kitchen, Dadi's home (the village home in other colours), showcase stage, village road.
4 pictures of people at work (`jobs/`): software developer, designer, marketer, finance manager.

- **Mood:** from the logo: indigo and violet, coral and amber warmth, teal accents, small crystals.
- **Time of day:** dusk for the village home, bright morning for the market and city street, sunset
  for the rooftop, night lights for the mela, daylight for the shop and the incubator, a starry evening for Jay's room and the kitchen. The village
  horizon stays rural (temple, water tank, trees); towers appear only in the city.
- **Shapes:** flat fills only, no gradients, filters or images. Each object has a lit side, a shade
  side on the right, and one thin bright edge line, like the logo's facets.
- **Colours:** only from `components/art/palette.ts`. Characters are brighter than backgrounds.
- **Characters:** 200 wide, 350 tall for Jay and more for taller people, so at the same width all are
  at the same scale. Feet at the bottom centre, facing right. Faces, arms and legs come from
  `characters/parts.tsx`. Each person has their own height, build, hair or headwear, and main
  colour. Elders welcome with open arms; younger people raise them. Three drawings:
  `idle`, `happy` and `worried` (only the face changes). All other feelings and actions are movements in `moves.ts` (hop, tilt, flip,
  slide, slight squash), with the feet as the fixed point. The shadow belongs to `Actor`.
- **Backgrounds:** `viewBox` 800 × 450, cropped at the sides on phones, so keep what matters in the
  middle 600 and leave an empty place to stand.
- **Map scenes** (`journey/`): isometric, on a 10 × 10 tile, built from the boxes, awnings, people and trees in
  `iso.tsx`. Light from the left: left side lit, right side in shade, thin bright front edges. Draw the back first.
- **Size:** at most about 2 KB compressed per file. No `id`s inside the art.
- **Story player** (`components/story/`): picture on top, one light speech bubble below it (at most
  15 words, its tail points at the speaker), one big button. Only the character who enters or speaks
  moves. A pick that isn't best gets a gentle violet card and "Try again", never red or a cross.
- **Voices:** a chapter opens with a Start button (phones allow sound only after a tap). The word being spoken gets a
  teal background with `ink` text; only colours change, so lines never move. Each bubble, outcome, lesson, job card
  and question has a 48 px "Listen again" speaker button in its top right corner, off while the sound is off.
- **Quiz** (`components/quiz/`): one question on a teal card at a time, a progress bar, one big button; answers look like the
  prompts in the chapters. Never red or green for an answer: it doesn't say what was right. On the map, a waiting quiz
  gets the same card as the current chapter.
- **The ending** (`components/ending/`): three cards, one at a time, with a progress bar. The plan is a teal card: an icon, a coloured
  label, a bold fixed sentence, and the student's own words in a quiet box. The AI's lines are violet and labelled "AI coach"; the fixed
  ones are amber. Missions are numbered cards. The certificate is 1600 × 1200: near-black, a brand-gradient frame, the logo and its crystals.
- **Storyteller lines** (no speaker) use a dark card with a teal border and no tail. Jay's notebook
  (ticks, a counter or a short note), his slate and his thought bubble lie over the picture, beside or
  between the people, never on a face. Money lies on a dark board with an amber frame on the right
  half (people stand on the left): amounts count up with a row of coins (one coin is about ₹50), written with ₹ to save
  space. His business box fills week by week, or empties. A rival shop's
  offer hangs on an amber cloth banner above the heads; a message shows on a phone. The lesson is a teal card with 3 numbered points. Prompts
  use tap-to-pick chips (if there is something to pick) and one text box, and always say that no answer is wrong.
- **AI coach** (`coach-reply.tsx`): a violet card under the student's own words, always labelled "AI coach". Three breathing dots
  while it thinks; Next stays usable but quiet (outlined) until the reply is there.
- **Less motion:** when the phone asks for it, only the drawing changes; nothing moves.

- **Job cards:** a picture of someone at a desk with what they make beside them, the job's name, then
  three short lines with an icon and a label: the work, who did it in our story, and a small thing to
  try. Simple words, and always a link to something the student has seen Jay or his friends do.

- **Next on long cards** (`next-bar.tsx`: job cards, lessons, prompts): on phones it stays just above the
  bottom navigation while the card scrolls behind it. Something missing in a prompt is scrolled into view.

## 8. Performance budget (cheap Android)

- First load JS for student pages: keep under ~150 KB gzipped; no UI kit. Framer Motion only through
  `components/art/actor.tsx` (`LazyMotion` + `domMin`), `components/home/` and `components/journey/` (`domAnimation`), never the full `motion` component.
- Icons: `lucide-react` line icons, imported one by one (tree-shaken, ~1 KB each), 20–24 px,
  stroke 2, `aria-hidden` when next to text.
- Images: `next/image` with explicit width/height (no layout shift), WebP/AVIF, `loading="lazy"`
  below the fold. The logo is shown at 40 px in headers (served resized, not the 520 px original).
- Fonts: 2 families (Inter `swap`, Hindi `optional`), only needed subsets; no icon fonts.
- No `backdrop-filter`, no large box-shadow stacks on scrolling lists, no autoplay media.

## 9. Accessibility checklist

- Text contrast ≥ 4.5:1 (all pairs above are measured); control borders ≥ 3:1.
- Visible focus ring (teal, 2 px + offset) on every interactive element; logical tab order.
- Every input has a visible label; errors are specific, placed under the field, announced.
- Icon-only buttons have `aria-label`; decorative icons `aria-hidden`.
- Status never by colour alone (icon + text).
- `lang="hi"` on Hindi text so screen readers pronounce it correctly.
- Zoom never disabled; layouts survive 200 % text size and landscape.
- Reduced motion respected.
