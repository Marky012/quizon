<!-- PROJECT LOGO -->
<br />
<div align="center">
  <a href="https://github.com/Marky012/quizon">
    <img src="public/assets/brand/quizon-logo.png" alt="QuizOn! logo" width="120" height="120">
  </a>

  <h1 align="center">QuizOn! — The Reading Quest</h1>

  <p align="center">
    <strong>Offline-first gamified reading app for Grade 5 learners</strong>
    <br />
    Master the purpose and important details of informational texts — through stories from their own town.
    <br />
    <a href="#demo--screenshots"><strong>See the Screenshots »</strong></a>
    ·
    <a href="https://github.com/Marky012/quizon/issues">Report Bug</a>
    ·
    <a href="https://github.com/Marky012/quizon/issues">Request Feature</a>
  </p>

  <!-- BADGES -->
  <p>
    <img src="https://img.shields.io/badge/version-0.1.0-blue.svg?style=flat-square" alt="Version">
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square" alt="PRs Welcome">
    <img src="https://img.shields.io/badge/stack-React%2019.3%20%7C%20Vite%208.3%20%7C%20TypeScript%205.9%20%7C%20Tailwind%20v4-informational?style=flat-square" alt="Tech Stack">
    <img src="https://img.shields.io/badge/PWA%20%2B%20Android-Capacitor%208-blueviolet?style=flat-square" alt="PWA and Android Ready">
    <img src="https://img.shields.io/badge/tests-374%20passing%20(30%20suites)-success?style=flat-square" alt="Tests">
    <img src="https://img.shields.io/badge/content-5%20Missions%20%2B%20400%20Quiz%20Items-ff69b4?style=flat-square" alt="Authored Content">
  </p>
</div>

<br />

---

## <img src="images/icons/grid.svg" width="22" height="22" valign="middle"/> Table of Contents
- [<img src="images/icons/bullseye-arrow.svg" width="16" height="16" valign="middle"/> Overview](#overview)
- [<img src="images/icons/features.svg" width="16" height="16" valign="middle"/> Features](#features)
- [<img src="images/icons/photo-capture.svg" width="16" height="16" valign="middle"/> Demo & Screenshots](#demo--screenshots)
- [<img src="images/icons/code-window.svg" width="16" height="16" valign="middle"/> Tech Stack](#tech-stack)
- [<img src="images/icons/time-fast.svg" width="16" height="16" valign="middle"/> Quick Start](#quick-start)
- [<img src="images/icons/console-controller.svg" width="16" height="16" valign="middle"/> Game Design & Pedagogy](#game-design--pedagogy)
- [<img src="images/icons/urban-planning.svg" width="16" height="16" valign="middle"/> Architecture](#architecture)
- [<img src="images/icons/browser-ui.svg" width="16" height="16" valign="middle"/> Accessibility](#accessibility)
- [<img src="images/icons/api-cloud.svg" width="16" height="16" valign="middle"/> Offline & PWA](#offline--pwa)
- [<img src="images/icons/web-test.svg" width="16" height="16" valign="middle"/> Testing & Quality Gates](#testing--quality-gates)
- [<img src="images/icons/time-check.svg" width="16" height="16" valign="middle"/> Deployment & Android APK](#deployment)
- [<img src="images/icons/road-map-pin.svg" width="16" height="16" valign="middle"/> Roadmap](#roadmap)
- [<img src="images/icons/apps-add.svg" width="16" height="16" valign="middle"/> Contributing](#contributing)

---

<a id="overview"></a>
## <img src="images/icons/bullseye-arrow.svg" width="24" height="24" valign="middle"/> Overview

**QuizOn!** is an offline-first, mobile-first gamified learning **Progressive Web App (PWA)** with a **Capacitor 8 Android shell** (`com.quizon.app`), built for Grade 5 learners in **Barangay Quezon, Tagbina, Surigao del Sur**. It teaches the DepEd English competency *"identifying the purpose and important details of informational texts (news, how-to, description, narrative)"* using:

- **Five playable Community Missions** set at real Barangay Quezon landmarks (guided by **Cardo**), with stops 6–8 staged as *Coming Soon*.
- **Eight guided reading skills** taught by canine helper companions (**the Woof Pack**) and **Teacher Reyes (*Ma'am*)**.
- **Six local passages (`T1–T6`)** powering a **three-tier Reading Trail** assessment (20 adaptive items per tier).
- A **2D Rescue Garage** where learners spend mission coins on workshop themes and decorations.

Progress lives **entirely on the learner's device** in `localStorage` (`quizon-game-storage`) with optional one-way teacher sync gated behind a feature flag. Install it once and it keeps working on a phone with no signal — a core requirement for rural classrooms with intermittent connectivity.

The learner journey:

```
Boot Gate (Install offer → Preload bar → Start/Continue)
  → 7-Stop Onboarding Spine:
      Welcome (choose helper + install card)
      → Profile (Girl/Boy character → full name → nickname)
      → 3-Panel Story Intro (A Storm Over Quezon)
  → Community Hub (/hub — greeting strip, 4-card carousel, 8-pup grass bench)
      ├── Community Map (/map → /level/:levelId → /level/:levelId/:stage)
      │     └── Levels 1–5 playable (Stops 6–8 Coming Soon)
      │         Discussion → Easy → Medium → Hard (earn coins + unlock pup)
      ├── Pup Collection (/pups)
      │     └── Locked → Collected → Active Helper (3/3 quick check → 3 hints/activity)
      ├── Rescue Garage (/garage)
      │     └── 6 wall/workshop themes + 12 placeable 2D decorations (17 upgrades)
      └── Mission Records (/record)
            └── Filterable All / Missions / Skills, KPI cards, mastery table, sync status

Classic Practice & Cumulative Trail (accessible directly via routes):
  ├── Woof School (/skills → /skill/:id → /pretest/:id)
  │     └── 8 skill lessons + 5-item Pre-Tests (5/5 to earn pup)
  └── Reading Trail (/arena → /quiz/:level → /result/:level)
        └── 3 tiers × 20 adaptive items → 70% to pass (max 3 attempts)
```

---

<a id="features"></a>
## <img src="images/icons/features.svg" width="24" height="24" valign="middle"/> Features

| Category | Highlights |
|----------|------------|
| <img src="images/icons/api-cloud.svg" width="18" height="18" valign="middle"/> **Offline-First PWA & Android** | **~21.3 MB precache across 134 entries** (all lazy route chunks, WebP/PNG/SVG art, fonts, and background music loop), `autoUpdate` service worker, deep-link offline fallback, shipped install icons, and **Capacitor 8** Android wrapper (`com.quizon.app`) |
| <img src="images/icons/road-map-pin.svg" width="18" height="18" valign="middle"/> **5 Community Missions** | Illustrated Barangay Quezon map with fuzzy search and floating pins: **1. Maricangcang Lake**, **2. Simifru Banana Farm**, **3. Quezon Barangay Hall**, **4. Quezon Tabogs Restaurant**, and **5. Semacio Store** (Stops 6–8 marked *Coming Soon*). Guided by **Cardo** across *Discussion → Easy → Medium → Hard* |
| <img src="images/icons/console-controller.svg" width="18" height="18" valign="middle"/> **9 Interactive Step Mechanics** | Missions use Zod-validated step types: `briefing`, `single-choice`, `multi-select`, `sort-groups`, `pyramid` (inverted pyramid), `order-rank`, `match-slots`, `two-step-vault`, and `sentence-builder` — with up to **3 pup hints per activity** |
| <img src="images/icons/urban-planning.svg" width="18" height="18" valign="middle"/> **Six Local Passages (`T1–T6`)** | News, how-to, description, and narrative set in Barangay Quezon and Caraga — *Heavy Rains over Agusan Island*, *Rice Price Drops at the Market*, *How to Plant Rice*, *How to Cook Tinolang Bahay*, *The Agusan River*, and *A Night by the Shore* |
| <img src="images/icons/features.svg" width="18" height="18" valign="middle"/> **The Woof Pack & Dual Gates** | 8 reading skills taught by pups whose names match each skill's initial letter. **Pre-Test:** `5/5` (unlimited retries). **Pup Activation Check:** `3/3` in Pup Collection. **Reading Trail tier:** `70% (14/20)`, capped at **3 attempts** |
| <img src="images/icons/apps-add.svg" width="18" height="18" valign="middle"/> **2D Rescue Garage & Coins** | Earn coins across mission stages (`25 / 40 / 50 / 60` + `100` level-complete bonus) and spend them on **6 wall/workshop themes** (including furnished *Honey-Wood*, *Mint Wainscot*, and *Junior Reporter Studio*) and **12 placeable decorations** with per-theme anchors (**17 upgrades total**) |
| <img src="images/icons/code-window.svg" width="18" height="18" valign="middle"/> **Adaptive Engine** | Mulberry32 seeded PRNG, Fisher-Yates option shuffling (removes positional bias), and miss-weighted question selection (up to **5×** weight on repeated misses) |
| <img src="images/icons/browser-ui.svg" width="18" height="18" valign="middle"/> **Three-Channel Feedback** | Color **+** icon badge (`✓` / `✕`) **+** written word (*TAMA* / *MALI*) + distractor-specific `errorTag` and Teacher Reyes's rule explanation. Color is never the only signal |
| <img src="images/icons/database.svg" width="18" height="18" valign="middle"/> **Mission & Reading Records** | Filterable (`All / Missions / Skills`) record view with KPI highlight cards, independent-vs-assisted answer rates, per-skill mastery table, weakest-skill review focus cards, Reading Trail tier history, and teacher sync status |
| <img src="images/icons/overview.svg" width="18" height="18" valign="middle"/> **Optional Teacher Sync** | Background snapshot sync with 4 triggers (`online`, progress signature, `visibilitychange`, 60 s heartbeat) and single-slot pending storage. Gated behind `FEATURES.teacherSync` in the student UI until the teacher dashboard is rolled out |
| <img src="images/icons/web-test.svg" width="18" height="18" valign="middle"/> **Accessibility & Ergonomics** | Roving tabindex, `A–D` / `1–4` keyboard shortcuts, `radiogroup` + live `alert`/`status` regions, `MutationObserver` heading focus management, `prefers-reduced-motion` support, and portal `Sheet` drawers with swipe-down dismiss |
| <img src="images/icons/time-fast.svg" width="18" height="18" valign="middle"/> **Synthesized SFX + Music Loop** | Web Audio API oscillator synthesis for all SFX plus a single ~3.9 MB looping background MP3, controlled by an instant mute toggle in Settings |

---

<a id="demo--screenshots"></a>
## <img src="images/icons/photo-capture.svg" width="24" height="24" valign="middle"/> Demo & Screenshots

All screenshots below are captured from the running mobile UI (`399 × 866` viewport).

### 1. Boot Gate & Offline Readiness

| First-Visit Offline Offer | Preload Progress & Reading Tips | Start / Continue Gate |
|:---:|:---:|:---:|
| <img src="images/screenshots/boot-install.png" alt="First-visit download and play offline prompt" width="240"/> | <img src="images/screenshots/boot-loading.png" alt="Boot preload bar at 93% with reading tip" width="240"/> | <img src="images/screenshots/boot-ready.png" alt="All set start gate with Continue playing button" width="240"/> |
| *Install once and play with no signal* | *Preloads chunks, art, music, and SW cache* | *Deliberate tap once everything is warm* |

### 2. 7-Stop First-Run Setup — Helper & Profile

| Welcome & Helper Picker | Profile: Character Picker | Profile: Official Full Name | Profile: In-Game Nickname |
|:---:|:---:|:---:|:---:|
| <img src="images/screenshots/welcome.png" alt="Welcome screen with glass helper cards and Sequence skill preview" width="200"/> | <img src="images/screenshots/profile-character.png" alt="Profile character picker with Girl and Boy options" width="200"/> | <img src="images/screenshots/profile-fullname.png" alt="Official full name input visible only to teacher" width="200"/> | <img src="images/screenshots/profile-nickname.png" alt="In-game nickname input capped at 12 characters" width="200"/> |
| *Glass pup cards + skill preview + install CTA* | *Choose Girl or Boy avatar* | *Full name (up to 60 chars, teacher only)* | *Nickname (up to 12 chars, stays on device)* |

### 3. Story Cutscene Intro

| Story 1 of 3 — Tala | Story 2 of 3 — Pipoy | Story 3 of 3 — Max |
|:---:|:---:|:---:|
| <img src="images/screenshots/intro-1.png" alt="Intro story panel 1: A Storm Over Quezon" width="240"/> | <img src="images/screenshots/intro-2.png" alt="Intro story panel 2: The Stories Fell Out of Order" width="240"/> | <img src="images/screenshots/intro-3.png" alt="Intro story panel 3: The Woof Pack" width="240"/> |
| *A Storm Over Quezon* | *The Stories Fell Out of Order* | *The Woof Pack* |

### 4. Hub Carousel & Woof School

| Hub — Stage 1 (Woof School) | Hub — Stage 2 (Reading Trail) | Hub — Stage 3 (Your Record) | Woof School — 8 Skills |
|:---:|:---:|:---:|:---:|
| <img src="images/screenshots/hub.png" alt="Hub carousel showing Woof School and the 8-pup grass bench" width="200"/> | <img src="images/screenshots/hub-trail.png" alt="Hub carousel showing Reading Trail card" width="200"/> | <img src="images/screenshots/hub-record.png" alt="Hub carousel showing Your Record card" width="200"/> | <img src="images/screenshots/skills.png" alt="Woof School 8-skill grid with pup badges" width="200"/> |
| *Greeting strip + stage card + pup bench* | *Reading Trail progress & CTA* | *Your Record progress & CTA* | *Expandable skill cards with completion chips* |

### 5. Guided Lesson & Three-Channel Skill Check

| Skill Lesson — Core Rule | Worked Example | Correct Feedback (`TAMA`) | Wrong Feedback (`MALI` + Rule) |
|:---:|:---:|:---:|:---:|
| <img src="images/screenshots/lesson.png" alt="Text Type lesson showing Tala's rule and Teacher Reyes" width="200"/> | <img src="images/screenshots/lesson-example.png" alt="Worked example on Heavy Rains over Agusan Island" width="200"/> | <img src="images/screenshots/correct.png" alt="Correct answer feedback with checkmark, TAMA badge, and Ma'am confirmation" width="200"/> | <img src="images/screenshots/feedback-wrong.png" alt="Incorrect answer feedback with MALI badge, TAMA reveal, and Teacher Reyes rule explanation" width="200"/> |
| *3-step bar, rule card, quick tip & Ma'am* | *Real Barangay Quezon passage* | *Color + `✓` + `TAMA` + explanation* | *Color + `✕`/`✓` + `MALI`/`TAMA` + Why not* |

### 6. Reading Trail, Adaptive Quiz & Helper Hints

| Reading Trail & Mid-Quiz Resume | Adaptive Quiz (Hint Locked) | Helper Picker Drawer | Helper Rule Tip |
|:---:|:---:|:---:|:---:|
| <img src="images/screenshots/arena.png" alt="Reading Trail with mid-quiz resume banner and tier cards" width="200"/> | <img src="images/screenshots/quiz.png" alt="Garden of Words quiz with How to Plant Rice passage" width="200"/> | <img src="images/screenshots/quiz-hint-picker.png" alt="Which helper do you need drawer showing 8 pup cards" width="200"/> | <img src="images/screenshots/quiz-hint-rule.png" alt="Help from Max sheet showing Main Topic tip" width="200"/> |
| *"You stopped halfway" resume + tier cards* | *20-item quiz on assigned passage `T3`* | *Pick the pup whose skill fits the item* | *Rule reminder, never a direct answer* |

### 7. Reading Record & Settings

| Reading Record — KPIs & Mastery | Reading Record — Tier Scores | Settings |
|:---:|:---:|:---:|
| <img src="images/screenshots/record.png" alt="My reading record with KPI cards and 8-skill mastery table" width="240"/> | <img src="images/screenshots/record-levels.png" alt="Reading record tier scores and sync actions" width="240"/> | <img src="images/screenshots/settings.png" alt="Settings screen with online badge, sound, motion, and roadmap" width="240"/> |
| *Pups earned, avg check, review count & table* | *Easy / Medium / Hard scores + sync CTA* | *Network badge, sound, motion & roadmap* |

> **Note on latest build updates:** The captures above reflect the full UI refresh captured prior to the latest Community Hub expansion. The current `main` branch also includes the redesigned 4-card **Community Hub** carousel (*Community Map*, *Pup Collection*, *Rescue Garage*, *Mission Records*), the interactive **Barangay Quezon Map** with Levels 1–5 (*Maricangcang Lake* through *Semacio Store*), **Pup Collection** 3/3 activation checks, the furnished **2D Rescue Garage**, updated **Mission Records** KPI cards with filter tabs, floating action **Toasts**, and the redesigned **Settings** screen with collapsible roadmap accordion.

---

<a id="tech-stack"></a>
## <img src="images/icons/code-window.svg" width="24" height="24" valign="middle"/> Tech Stack

### <img src="images/icons/browser-ui.svg" width="20" height="20" valign="middle"/> Frontend & Mobile
- **React 19.3** + **TypeScript 5.9** — strict types across content schemas, state, and UI
- **Vite 8.3** — dev server, code-splitting bundler, and PWA build pipeline
- **Tailwind CSS v4.3** (`@tailwindcss/vite`) — utility styling layered on custom CSS design tokens
- **React Router 7.18** — clean browser routing with a **lazy-loaded chunk per route**, each inside its own `Suspense` + `ErrorBoundary`
- **Zustand 5.0** — single persisted store (`quizon-game-storage`) with selector hooks
- **Capacitor 8.6** — native Android wrapper (`com.quizon.app`) + `@capacitor/assets`

### <img src="images/icons/database.svg" width="20" height="20" valign="middle"/> Content & Data
- **Zod 4.6** — runtime schemas validating the skill manifest, question bank, tier definitions, and all 9 mission step kinds
- **5 playable Community Missions** (`src/content/sessions/session1..5.ts`), lazy-loaded per level
- **400 authored quiz questions** (148 core + 84 per tier pool), every distractor carrying a pedagogical `errorTag`
- **Fisher-Yates shuffle + miss-weighted adaptive selection** — `src/logic/select.ts`
- **Fuzzy search** — `src/lib/fuzzySearch.ts` for finding stops on the Community Map

### <img src="images/icons/api-cloud.svg" width="20" height="20" valign="middle"/> PWA & Offline
- **vite-plugin-pwa 1.3** + **Workbox** — `generateSW`, `autoUpdate`, `navigateFallback: '/index.html'`
- Precaches **every** JS/CSS/HTML/SVG/PNG/JPG/JPEG/WEBP/WOFF2/ICO/MP3 asset — **134 entries, ~21.3 MB** (`maximumFileSizeToCacheInBytes: 12 MB`)
- **No `includeAssets`** — kept omitted on purpose so Workbox never encounters duplicate precache URLs (`globPatterns` already covers every file in `public/`)
- **Web Audio API** oscillator SFX + single looping background MP3 track

### <img src="images/icons/web-test.svg" width="20" height="20" valign="middle"/> Dev Tools & Testing
- **Vitest 5.0** + **jsdom 30** — **374 automated tests across 30 suites**
- **Type-check gate** — `npm run build` runs `tsc -b --noEmit` before bundling
- **Seeded PRNG** (Mulberry32) — reproducible shuffles and tests
- **Compile-time guarded `/dev` menu** — route index + state presets (including auto-applied `everything` preset when `VITE_DEV_MODE=1`), tree-shaken out of the learner build

---

<a id="quick-start"></a>
## <img src="images/icons/time-fast.svg" width="24" height="24" valign="middle"/> Quick Start

Requires **Node.js `^20.19.0 || >=22.12.0`** and npm (no backend required for local development).

```bash
# Clone the repository
git clone https://github.com/Marky012/quizon.git
cd quizon

# Install dependencies
npm install

# Start the dev server (LAN-reachable so a phone on the same Wi-Fi can load it)
npm run dev
# -> http://localhost:8080
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Vite dev server on `http://localhost:8080`, exposed on the local network (`host: true`) |
| `npm run build` | Type-check (`tsc -b --noEmit`) then build the production bundle & service worker into `dist/` |
| `npm run preview` | Serve the production build locally on port `8080` |
| `npm test` | Run the full Vitest suite (30 files, 374 tests) |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run Vitest with coverage reporting |
| `npm run apk` | Build web bundle, run `cap sync android`, and assemble a debug APK (`gradlew assembleDebug`) |
| `npm run lint` | ESLint (configuration pending — see [Roadmap](#roadmap)) |

> **Tip for testing on a phone:** Open `http://<your-computer-ip>:8080` on any device on the same Wi-Fi to inspect touch targets, swipe sheets, and audio.

---

<a id="game-design--pedagogy"></a>
## <img src="images/icons/console-controller.svg" width="24" height="24" valign="middle"/> Game Design & Pedagogy

### Community Map Missions (Levels 1–8)

Each playable level lives at a Barangay Quezon landmark and guides the learner sequentially through **Discussion → Easy → Medium → Hard** with **Cardo** (up to **3 pup hints per activity**, plus independent-vs-assisted tracking):

| Level | Location | Topic | Reward Pup | Status |
|:---:|----------|-------|------------|:------:|
| 1 | **Maricangcang Lake** | Main Idea & Inverted Pyramid | Max | Playable |
| 2 | **Simifru Banana Farm** | News Report & 5W1H | Tala | Playable |
| 3 | **Quezon Barangay Hall** | Author's Purpose | Pipoy | Playable |
| 4 | **Quezon Tabogs Restaurant** | Drawing Conclusions | Waffle | Playable |
| 5 | **Semacio Store** | Making Generalizations | Kobe | Playable |
| 6 | Community Stop 6 | Session 6 | Scarlett | Coming Soon |
| 7 | Community Stop 7 | Session 7 | Franky | Coming Soon |
| 8 | Community Stop 8 | Session 8 | Coco | Coming Soon |

**Coin economy** (`src/logic/sessionProgression.ts`): Discussion `+25` · Easy `+40` · Medium `+50` · Hard `+60` · Level Complete bonus `+100`. Coins unlock **5 paid wall/workshop themes** and **12 placeable 2D decorations** in the **Rescue Garage** (`src/content/garage.ts`).

### The 8 reading skills and the Woof Pack

Each pup's name begins with the initial letter of the skill it teaches — a built-in mnemonic hook:

| # | Skill | Helper | Breed | What the learner practises |
|---|-------|--------|-------|------------------------------|
| 1 | Text Type | **Ta**la | Shiba Inu | Recognising news, how-to, description, and narrative texts |
| 2 | Purpose | **Pi**poy | Basset Hound | Identifying why the text was written |
| 3 | Main Topic | **Ma**x | Golden Retriever | Finding what the whole text is about |
| 4 | Key Details | **Ko**be | English Pointer | Spotting names, places, dates, and numbers |
| 5 | Sequence | **Sc**arlett | Rough Collie | Putting steps or events in order |
| 6 | Wh-Questions | **Wa**ffle | Papillon | Finding who, what, when, where, and why |
| 7 | Fact or Opinion | **Fr**anky | Pug | Separating verifiable facts from opinions |
| 8 | Characters | **Co**co | Philippine Aspin | Tracking who is speaking and who is talked about |

`src/content/manifest.ts` is the **single source of truth** — boot-time Zod validation fails loudly on duplicate IDs or mnemonic drift.

### Assessment gates & tunable rules

| Gate | Requirement | Attempts | Purpose |
|------|-------------|----------|---------|
| **Pre-Test** (Woof School) | **5 / 5** | Unlimited free retries | Concept-scoped mastery check per skill |
| **Pup Activation Check** (Pup Collection) | **3 / 3** | Unlimited free retries | Unlocks a collected pup's active hint badge |
| **Reading Trail tier** | **70%** (14 / 20) | Max **3** | Cumulative story assessment; flags `needsAttention` if exhausted |

Key constants in `src/constants/gameConfig.ts` and `src/logic/sessionProgression.ts`:

| Rule | Value |
|------|-------|
| `PASSING_SCORE` | `70` |
| `MAX_ATTEMPTS` | `3` |
| `PRETEST_QUESTION_COUNT` / `PRETEST_PASSING_SCORE` | `5` / `5` |
| `HINTS_PER_LEVEL` (Reading Trail) | `1` (unlocked after first correct answer) |
| `SESSION_HINTS_PER_ACTIVITY` (Missions) | `3` |
| `ANSWER_FEEDBACK_DELAY` | `2000 ms` |
| `QUESTION_HISTORY_LIMIT` | `200` (ring buffer for adaptive weighting) |
| `MAX_FULL_NAME` / `MAX_NICKNAME` | `60` / `12` characters |

### Feedback that teaches

Every option tap triggers **three channels at once** — color, icon badge (`✓`/`✕`), and written label (*TAMA*/*MALI*) — alongside the distractor's specific `errorTag` (*Why not*) and the underlying reading rule (*The rule*).

---

<a id="architecture"></a>
## <img src="images/icons/urban-planning.svg" width="24" height="24" valign="middle"/> Architecture

### Routing (18 screens + legacy redirects + guarded `/dev`)

**Boot (`/`) is the only redirector**; every other screen self-guards its own params and displays a reassuring message on bad IDs instead of silently bouncing.

```
/  ->  Boot (download -> preload -> start)  ->  /welcome  ->  /profile  ->  /intro  ->  /hub
                                                                                          |
      +------------------+------------------+------------------+------------------+-------+
      |                  |                  |                  |                  |
   /map                /pups            /garage            /record            /settings
      |
  /level/:levelId
      |
  /level/:levelId/:stage   (discussion | easy | medium | hard)

  Direct skill & trail routes:
    /skills  ->  /skill/:id  ->  /pretest/:id
    /arena   ->  /quiz/:level  ->  /result/:level

  Legacy redirects:
    /challenges -> /map    /bantayan -> /pups    /progress -> /record

  Dev-only (tree-shaken out unless DEV or VITE_DEV_MODE=1):
    /dev
```

### State

A single **Zustand** store persisted to `localStorage` under `quizon-game-storage`:

- Learner identity: `playerGender`, `playerFullName` (max 60), `playerNickname` (max 12), `classCode`, `learnerCode`
- Community Hub progression: `sessionProgress` (per level 1–8), `activeSessionRuns` (mid-activity resume), `pupActivated`, `coins`, `garage` (unlocked/selected wall + unlocked/placed decorations)
- Woof School & Reading Trail: per-skill completion, pup earned/uses, best pre-test score, tier attempts, assigned stories, active quiz attempt, `needsAttention`, and atomic answer persistence
- Preferences: `soundEnabled`

### Content pipeline

```
src/content/manifest.ts             → skills, pups, Teacher Reyes (single source of truth)
src/content/world.ts                → place names, tier metadata, story pool IDs
src/content/garage.ts               → 6 wall/workshop themes & 12 2D decorations
src/content/texts.ts                → 6 local passages (T1–T6)
src/content/schemas.ts              → Zod schemas for questions & manifest
src/content/questions.ts            → 148 core questions + 5 pre-test items per skill
src/content/questions{Easy,Medium,Hard}.ts → 84 questions per tier pool
src/content/sessions/types.ts       → Zod schemas for all 9 interactive mission step kinds
src/content/sessions/index.ts       → Level summaries, map coordinates & lazy dynamic loaders
src/content/sessions/session1..5.ts → Full authored Barangay Quezon missions (Levels 1–5)
src/logic/select.ts                 → Fisher-Yates shuffle + miss-weighted item selection
src/logic/sessionProgression.ts     → Unlock rules, coin rewards, completion helpers
```

### Optional sync to the teacher's dashboard

```
src/sync/types.ts       → Versioned wire payload schema
src/sync/payload.ts     → Pure snapshot builder + progress signature gating
src/sync/storage.ts     → Single pending slot + device ID
src/sync/client.ts      → Single timeout-guarded POST (12 s abort)
src/sync/manager.ts     → 4 triggers: online, progress change, foreground, 60 s heartbeat
src/sync/classCode.ts   → Class code normalization & validation
```

- **Feature gate:** `FEATURES.teacherSync` in `src/constants/features.ts` controls whether the class-code linking UI is shown in Settings and Record (currently `false` while the teacher dashboard rollout is finalized).
- **Three `VITE_SYNC_ENDPOINT` build states:**
  - *Set to a URL* → posts snapshots to that endpoint.
  - *Explicitly empty (`VITE_SYNC_ENDPOINT=`)* → disables network sync completely (recommended for devmode/demo builds).
  - *Unset* → falls back to the built-in default endpoint defined in `src/sync/client.ts`.
- **Privacy:** snapshots carry `learnerCode` and `fullName` (normalized, max 60 chars) for teacher identification; `playerNickname` and `playerGender` never leave the device.
- **Resilience:** full-snapshot, single-slot design — lost requests cost nothing because the next successful send carries the full current state.

### Project layout

```
quizon/
├── index.html                  # HTML entry, PWA meta, font preloads
├── vite.config.ts              # Vite 8 + Tailwind 4 + Workbox PWA + @ alias
├── vitest.config.ts            # Vitest 5 + jsdom config
├── capacitor.config.ts         # Capacitor 8 Android config (com.quizon.app)
├── netlify.toml                # Netlify build, SPA rewrite & cache headers
├── render.yaml                 # Render Blueprint (student + devmode static sites)
├── .node-version               # Node 22 pin for cloud builds
├── android/                    # Native Android project (built via npm run apk)
├── assets/                     # Capacitor icon & splash source images
├── images/                     # README icons and mobile UI screenshots
├── public/assets/              # Runtime art: brand, pups, world, quest, music, icons
└── src/
    ├── screens/                # 18 lazy-loaded screens
    ├── components/             # Shared UI + components/session/ mission views
    ├── constants/              # features.ts, gameConfig.ts, onboarding.ts
    ├── content/                # manifest, world, garage, texts, questions, sessions/
    ├── logic/                  # attempt, scoring, select, sessionProgression
    ├── store/                  # Zustand persisted store (gameStore.ts)
    ├── sync/                   # Optional teacher snapshot sync subsystem
    ├── lib/                    # audio, appBack, fuzzySearch, install, preload, random
    └── dev/                    # /dev route index + auto-seeding presets (DEV only)
```

---

<a id="accessibility"></a>
## <img src="images/icons/browser-ui.svg" width="24" height="24" valign="middle"/> Accessibility

- **Never color alone** — every option carries color, an icon badge (`✓` / `✕` / letter), *and* written feedback (*TAMA* / *MALI*)
- **Keyboard friendly** — roving tabindex with arrow keys, plus `1`–`4` or `A`–`D` direct answer shortcuts
- **Screen reader support** — `role="radiogroup"` / `role="radio"`, assertive `role="alert"` for wrong answers, polite `role="status"` for right answers
- **Focus management** — `MutationObserver` moves focus to the new screen's `<h1>` after every route transition
- **Reduced motion** — `prefers-reduced-motion` suppresses animations, bounces, and confetti bursts
- **Touch ergonomics** — generous tap targets, swipe-down portal `Sheet` drawers, and clear high-contrast cards

---

<a id="offline--pwa"></a>
## <img src="images/icons/api-cloud.svg" width="24" height="24" valign="middle"/> Offline & PWA

| Property | Value |
|----------|-------|
| Strategy | `generateSW` via `vite-plugin-pwa`, `registerType: 'autoUpdate'` |
| Precache | **134 entries, ~21.3 MB** (`**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2,ico,mp3}`) |
| Navigation fallback | `/index.html` — deep links resolve offline |
| Runtime cache | `NetworkFirst` for documents, `CacheFirst` for fonts |
| Stale cache | `cleanupOutdatedCaches: true` |
| Install icons | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` |
| Storage | `localStorage` (`quizon-game-storage`), plus optional one-way teacher sync |

---

<a id="testing--quality-gates"></a>
## <img src="images/icons/web-test.svg" width="24" height="24" valign="middle"/> Testing & Quality Gates

**374 automated tests across 30 suites**, run via `npm test`:

| Area | Test Suites |
|------|-------------|
| **Screens & Onboarding** | `Boot.test.tsx`, `welcomePicker.test.tsx`, `onboardingGates.test.tsx`, `CommunityMap.test.tsx`, `RescueGarage.test.tsx` |
| **UI Components** | `QuestionCard.test.tsx`, `SessionStepView.test.tsx`, `StageCarousel.test.tsx`, `pupBench.test.tsx`, `routeFallback.test.tsx`, `Sheet.test.tsx`, `Toast.test.tsx`, `NetworkBadge.test.tsx`, `ConfettiBurst.test.tsx` |
| **Content & Validation** | `content.test.ts`, `references.test.ts`, `sessions.test.ts` |
| **Logic & Progression** | `attempt.test.ts`, `scoring.test.ts`, `select.test.ts`, `sessionProgression.test.ts` |
| **Store & Sync** | `gameStore.test.ts`, `sessionStore.test.ts`, `sync.test.ts`, `manager.test.ts` |
| **Utilities & Dev** | `appBack.test.tsx`, `fuzzySearch.test.ts`, `install.test.ts`, `preload.test.ts`, `bypass.test.ts` |

```bash
# Full quality gate
npm test -- --run && npm run build
```

---

<a id="deployment"></a>
## <img src="images/icons/time-check.svg" width="24" height="24" valign="middle"/> Deployment & Android APK

QuizOn! builds as a **fully static SPA** (`dist/`) and includes ready-to-use configs for both **Netlify** (`netlify.toml`) and **Render** (`render.yaml`).

- **Required host rule:** rewrite all unknown paths (`/*`) to `/index.html` (`200`), and serve `/sw.js` and `/index.html` with `Cache-Control: public, max-age=0, must-revalidate` so updates propagate immediately.
- **Render Blueprint (`render.yaml`):** defines two static sites on `main` — `quizon-student` (learner build) and `quizon-student-devmode` (`VITE_DEV_MODE=1`).

### Devmode build (testers & demos)

Setting `VITE_DEV_MODE=1` auto-applies the `everything` preset on launch (onboarding skipped, all 8 lessons/pups earned, Reading Trail tiers pre-answered and passed) and enables `/dev` to switch presets and jump to any screen. The learner build omits this flag, so both the seeder and `/dev` are tree-shaken out.

> **Important:** On any devmode or demo build, explicitly set `VITE_SYNC_ENDPOINT=` (empty) so preset data can never reach a real teacher endpoint.

```powershell
# Local devmode preview (PowerShell)
$env:VITE_DEV_MODE="1"; $env:VITE_SYNC_ENDPOINT=""; npm run build
Remove-Item Env:\VITE_DEV_MODE, Env:\VITE_SYNC_ENDPOINT
npm run preview
```

### Android APK (Capacitor 8)

```bash
npm run apk
# Builds dist/, syncs assets into android/, and runs gradlew assembleDebug
```

---

<a id="roadmap"></a>
## <img src="images/icons/road-map-pin.svg" width="24" height="24" valign="middle"/> Roadmap

- [ ] **Community Missions 6–8** — add authored content for Stops 6–8 (Scarlett, Franky, Coco)
- [ ] **Open feature flags** (`src/constants/features.ts`) — `teacherSync`, `profileEdit`, and teacher-protected `switchLearner`
- [ ] **Settings enhancements** — lighter mode toggle, music volume slider, customizable text size, and learner profile photo
- [ ] **Teacher dashboard insights** — show missed item text (not just IDs) and teacher feedback
- [ ] **Localization & read-aloud** — Filipino/Taglish narration layer and text-to-speech for passages
- [ ] **Tooling** — add ESLint + Prettier configuration for the declared `lint` script

---

<a id="contributing"></a>
## <img src="images/icons/apps-add.svg" width="24" height="24" valign="middle"/> Contributing

1. **Content stays data-driven:** skills/pups live in `src/content/manifest.ts`, missions in `src/content/sessions/`, and garage upgrades in `src/content/garage.ts`.
2. **Every distractor needs an `errorTag`** so wrong taps still teach.
3. **Run the quality gate before pushing:** `npm test -- --run && npm run build`.
4. **Stay offline-first and lightweight** — assume low-end phones on intermittent school Wi-Fi.

---

## <img src="images/icons/overview.svg" width="20" height="20" valign="middle"/> Acknowledgements

- **DepEd English competency** — *Identifying the purpose and important details of informational texts (news, how-to, description, narrative)*, Grade 5
- **Cardo & Teacher Reyes (*Ma'am*)** — our in-game guides across Barangay Quezon missions, Woof School lessons, and skill checks
- The learners, teachers, and parents of **Barangay Quezon, Tagbina, Surigao del Sur**

---

<div align="center">
  <sub>Built with React 19, Vite 8, TypeScript, Tailwind CSS v4, and Capacitor 8 · Offline-first for Grade 5 classrooms</sub>
</div>
