# Redesign Notes — Minimal Editorial Portfolio

Branch: `redesign/minimal-editorial` (`main` untouched)

## 1. Repository Summary & Files Changed

### What was preserved untouched (per rules)
- `/admin` (`app/admin/**`)
- `/api/*` (`app/api/**`, including `/api/github-contributions`, `/api/projects`, `/api/blog`, `/api/visitor`, `/api/admin/*`)
- `prisma/schema.prisma` and `prisma/migrations/**`
- `.env`
- `components/VisitorCounter.tsx` & `components/GithubHeatmap.tsx`

### Phase 1 — Design System, Fonts, Navigation & Footer
- `app/globals.css`: Replaced wide 1040px technical frame tokens with a centered `640px` column (`16px` mobile / `24px` sm+ side padding), `.stage-dots` for interactive stage canvases, light-mode default (`#ffffff` / `#1a1a1a` / `#6b6b6b` / `#ececec` / `#f6f6f6` soft card / `#c8c8c8` link underline), dark-mode tokens, `:focus-visible` outlines, and `prefers-reduced-motion` support.
- `app/layout.tsx`: Switched to `Geist` and `Geist_Mono` via `next/font/google`, set `ThemeProvider` `defaultTheme="light"`, removed `TechnicalGrid`.
- `components/Nav.tsx`: Single-column minimal header with `Tarun Saxena`, row of text links (`Home`, `About`, `Notes`, `Experiments`, `Work`, `Resume`), active underline, Web Audio synthesized ~80ms theme-switch tick sound (respects `prefers-reduced-motion`), mute toggle (`localStorage` persisted, default ON), and subtle theme toggle.
- `components/Footer.tsx`: Live `Asia/Kolkata` clock (`HH:MM AM/PM in Delhi`), client-side Open-Meteo weather (`30 min` `localStorage` cache, silent fallback), and social icons (GitHub, X, LinkedIn, Email).
- Deleted unused legacy layout components: `components/HeroBanner.tsx`, `components/NavigationMenuModal.tsx`, `components/TechnicalGrid.tsx`, `components/ThemeAudioDock.tsx`.

### Phase 2 — Pages, Stages & Interactive Demos
- **Home (`app/page.tsx`):**
  - `components/home/CurrentlyCard.tsx` + `content/currently.ts` + `public/currently/{1,2,3}.svg`
  - `components/home/SkillsSection.tsx` + `content/skills.ts` (static pill chips with colored brand icons, reused on `/about`)
  - `components/home/RecentNotes.tsx`
  - `components/home/ExperimentsPreview.tsx`
  - `components/home/SelectedWork.tsx`
  - `components/GithubHeatmap.tsx` (grayscale, horizontally scrollable inside its 640px container)
- **Interactive 2D Canvas Stages (`components/stages/`):**
  - `components/stages/StageFrame.tsx` (`640 × 170px` dotted frame + right-margin caption hidden below `1100px`)
  - `components/stages/FrogPondStage.tsx` (Home stage: interactive day/night pond with 5 lily pads, 3 blinking/breathing frogs, falling sakura petals, ripples, and night fireflies)
  - `components/stages/LoadBalancerStage.tsx` (Moved to `/experiments#load-balancer`: Round robin, Least connections, Random, IP hash, 10th-click simulated node failure, request counter)
  - `components/stages/NotesStage.tsx` (Word network from latest 8 note titles with proximity lines and pointer repulsion)
  - `components/stages/QueueJamStage.tsx` (Job stream → queue → worker with click/tap burst injection)
- **Experiments (`app/experiments/page.tsx`):**
  - `content/experiments.ts`
  - `components/experiments/RetryStormDemo.tsx` (in-browser BullMQ retry-storm simulator with sliders, backoff modes, and live SVG chart)
  - `components/stages/LoadBalancerStage.tsx` (`#load-balancer` interactive playground section)
- **Work, Notes, About, Resume & Feeds:**
  - `lib/projects.ts`, `app/work/page.tsx`, `app/work/[slug]/page.tsx`
  - `content/notes.ts`, `app/notes/page.tsx`, `app/notes/[slug]/page.tsx`
  - `app/about/page.tsx`, `app/resume/page.tsx`

## 2. Routes & Redirects

| Route | Purpose |
| --- | --- |
| `/` | Home (Frog Pond stage, bio, Socials, Skills, Recent Notes, Experiments preview, Selected Work, GitHub heatmap) |
| `/notes` | Word Network stage + all notes |
| `/notes/[slug]` | Individual note detail page |
| `/experiments` | Queue Jam stage, Experiments grid, BullMQ Retry-Storm Simulator |
| `/work` | Timeline of projects (Prisma `Project` + fallback) with horizontal screenshot strips |
| `/work/[slug]` | Individual project detail page |
| `/about` | Bio, engineering principle, plain stack list, GitHub contribution heatmap, social links |
| `/resume` | 640px embedded PDF resume with open/download links |
| `/blog`, `/blog/[slug]` | Redirects to `/notes` and `/notes/[slug]` |
| `/projects`, `/projects/[slug]` | Redirects to `/work` and `/work/[slug]` |

## 3. How to Edit Content

- **Currently block (`content/currently.ts`):** Update `building`, `learning`, `practicing`, `listeningTo`, `lastUpdated`, or `thumbnails`. Replace placeholder images in `public/currently/1.svg`, `2.svg`, `3.svg` (or update paths in `content/currently.ts`).
- **Experiments (`content/experiments.ts`):** Add or reorder tiles in `EXPERIMENTS`.
- **Notes (`content/notes.ts`):** Add or edit entries in `NOTES` (`slug`, `title`, `date`, `summary`, `body`).
- **Work (`lib/projects.ts` + `/admin`):** Projects load from Prisma `Project` rows first (managed via `/admin`), falling back to `DEFAULT_PROJECTS` in `lib/projects.ts` if the database has no entries or is unreachable.

## 4. Verification & Notes

- `npm run build`: Passed (`exit 0`, all 29 routes compiled/generated).
- `npm run lint`: All newly created and modified files pass with **0 errors and 0 warnings**. Global `npm run lint` reports 16 pre-existing issues (`@typescript-eslint/no-explicit-any` / `react-hooks/set-state-in-effect`) strictly inside untouched legacy/protected files (`app/admin/page.tsx`, `app/api/github-contributions/route.ts`, `app/api/projects/**`, `components/GithubHeatmap.tsx`, `components/ProjectsSection.tsx`).
- `public/currently/{1,2,3}.svg` are placeholder thumbnails ready to swap with personal photos/artwork.
- `content/notes.ts` powers `/notes` directly because `prisma/schema.prisma` currently has no `Blog` model (and `/api/blog` returns `{ posts: [] }`).
- Visual checks were verified via HTTP route/redirect tests against `next start` and CSS/component inspection (no headless Playwright browser was installed in the environment).
