# Redesign Notes — Minimal Editorial Portfolio

Branch: `redesign/minimal-editorial` (`main` untouched)

## 1. Repository Summary & Files Changed

### What was preserved untouched
- `/admin` (`app/admin/**`)
- `/api/*` (`app/api/**`, including `/api/github-contributions`, `/api/projects`, `/api/blog`, `/api/visitor`, `/api/admin/*`)
- `prisma/schema.prisma` and `prisma/migrations/**`
- `.env`
- `components/VisitorCounter.tsx`

### Design System, Navigation & Footer
- `app/globals.css`: Centered `640px` column (`16px` mobile / `24px` sm+ side padding), `.stage-dots` for stage frames, light-mode default (`#ffffff` / `#1a1a1a` / `#6b6b6b` / `#ececec` / `#f6f6f6` soft card / `#c8c8c8` link underline), dark-mode tokens, `:focus-visible` outlines, `prefers-reduced-motion` support, and typography scale tokens (`--text-page-headline: 26px`, `--text-section-heading: 18px` mobile / `20px` sm+, `--text-card-title: 15px`, `--text-body: 14.5px`, `--text-meta: 13px`, `--text-meta-sm: 12px`).
- `components/SectionHeader.tsx`: Shared section header (`title`, optional `href` + `linkLabel`, optional `description`, `24px` bottom spacing, `.section-heading` class from `globals.css`) used across `SkillsSection`, `ProjectsSection`, `MergedPrs`, `GithubHeatmap`, and `LatestPosts`.
- `app/page.tsx`: `72px` gap from intro paragraphs to `Skills`, `72px` mobile / `96px` desktop section spacing (no divider lines).
- `app/layout.tsx`: `Geist` and `Geist_Mono` via `next/font/google`, `ThemeProvider` `defaultTheme="light"`.
- `components/Nav.tsx`: Minimal header with `Tarun Saxena`, row of text links (`Home`, `About`, `Projects`, `Resume`, plus `Blog` when `SHOW_BLOG` is `true`), Web Audio ~80ms theme-switch tick sound (respects `prefers-reduced-motion`), and Phosphor `Sun` / `Moon` (`duotone`) theme toggle.
- `components/Footer.tsx`: Shows `"Thanks for stopping by."`, live visitor count (`"You're visitor #1,234"` via `/api/visitor`, hidden on loading/error), and Phosphor `duotone` social icons (`GithubLogo`, `XLogo`, `LinkedinLogo`, `EnvelopeSimple`), with `mt-[120px] sm:mt-[160px]` + `pt-12` spacing and no top divider line.
- `content/config.ts`: Single source of truth for `SHOW_BLOG` and `AGE = 20` (used across Home, About, `ProfileHeader`, and `AboutSection`).

### Home, Stages & Sub-pages
- **Home (`app/page.tsx`):**
  - `components/stages/FrogPondStage.tsx` inside `components/stages/StageFrame.tsx`
  - Headline + bio + `components/home/SocialLinks.tsx`
  - `components/home/SkillsSection.tsx` + `content/skills.ts` (4 grouped rows: `Frontend`, `Backend`, `Data`, `DevOps`, with Geist Mono `11px` uppercase labels)
  - `components/home/LatestPosts.tsx` (hidden while `SHOW_BLOG` is `false`)
  - `components/home/ProjectsSection.tsx` (shows `Argus` + `Retry Storm Simulator` using `components/projects/ProjectCard.tsx`, with theme-aware `public/projects/retry-storm-chart-black.png` in light mode and `public/projects/retry-storm-chart-white.png` in dark mode)
  - `components/home/MergedPrs.tsx` + `lib/mergedPrs.ts`
  - `components/GithubHeatmap.tsx` (grayscale, fits inside `640px` desktop and scrolls horizontally inside its box on mobile)
- **Frog Pond Stage (`components/stages/FrogPondStage.tsx`):**
  - Offscreen canvas sprite cache for lily pads (with lotus buds, veins, rim highlights) and frogs (spotted body, folded legs with toes), rebuilt on theme or DPR change.
  - Water gradient with drifting light patches, curved waves, fading sparkles, edge vignette, and night-mode fireflies.
  - Petals sink on landing ("plop" ripples + bubbles + eyes/nose peeking above water) before the frog swims to the nearest empty pad.
  - Cursor-tracking pupils, ~45px startle reaction (wide eyes + hop to farthest empty pad, 1.5s cooldown), strict one-frog-per-pad occupancy, and right-margin `jumps` + `splashes` counters.
- **Blog (`app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `components/stages/BlogStage.tsx`, `content/posts.ts`):**
  - Hidden via `SHOW_BLOG = false` in `content/config.ts` (`notFound()` on `/blog` routes while off).
- **Projects, About, Resume:**
  - `lib/projects.ts`, `components/projects/ProjectCard.tsx`, `app/projects/page.tsx`, `app/projects/[slug]/page.tsx` (includes `Retry Storm Simulator` linking to `https://github.com/Tarun-saxena/bullmq-retry-storm-sim`, using theme-aware `public/projects/retry-storm-chart-black.png` / `retry-storm-chart-white.png`, and `PROJECT_STATUS` pills)
  - `app/about/page.tsx` (`220px` personal photo banner `public/about-photo.jpg`, 4-paragraph bio using `AGE`, `MergedPrs`)
  - `app/resume/page.tsx`

## 2. Routes & Redirects

| Route | Purpose |
| --- | --- |
| `/` | Home (`FrogPondStage`, bio, socials, `Skills`, `Projects`, `Open Source`, `GitHub` heatmap) |
| `/about` | Photo banner, bio, `Open Source` |
| `/projects` | 2-column project card grid (Prisma `Project` + `DEFAULT_PROJECTS` fallback) |
| `/projects/[slug]` | Individual project detail page |
| `/resume` | Embedded PDF resume with open/download links |
| `/blog`, `/blog/[slug]` | Tech blog (`notFound()` while `SHOW_BLOG` is `false`) |
| `/notes`, `/notes/[slug]` | Temporary redirects (`permanent: false`) to `/blog` and `/blog/[slug]` (in `next.config.ts`) |
| `/experiments` | Temporary redirect (`permanent: false`) to `/` (in `next.config.ts`) |
| `/work`, `/work/[slug]` | Temporary redirects (`permanent: false`) to `/projects` and `/projects/[slug]` (in `next.config.ts`) |

## 3. Enabling the Blog in January

1. Open `content/config.ts` and change `export const SHOW_BLOG = false;` to `export const SHOW_BLOG = true;`.
2. Add articles to `POSTS` in `content/posts.ts` (`slug`, `title`, `date`, `summary`, `body`).
3. `Blog` automatically appears in the Nav, `Latest posts` appears on Home, and `/blog` + `/blog/[slug]` + `BlogStage` become active.

## 4. How Open Source (External Merged PRs) Works (`lib/mergedPrs.ts` + `components/home/MergedPrs.tsx`)

- Runs server-side with `next: { revalidate: 3600 }`, wrapped in `try/catch` (returns `[]` on error).
- Sends `Authorization: Bearer ${process.env.GITHUB_TOKEN}` when `GITHUB_TOKEN` is set; works unauthenticated otherwise.
- Queries `https://api.github.com/search/issues` for external merged PRs only:
  `author:Tarun-saxena+type:pr+is:merged+-user:Tarun-saxena`
- Sorts newest first, capped at 6 total, rendered under the `"Open Source"` heading on Home (after `Projects`, before `GitHub` heatmap) and on `/about`.

## 5. Performance Pass (Before / After Timings)

Measured on `npm start` (`next start -p 3005`) after `npm run build` vs. the reported `next dev` baseline:

| Endpoint / Route | Before (`next dev` reported) | After (`next start`, 1st / cold) | After (`next start`, 2nd / cached) |
| --- | --- | --- | --- |
| `GET /` | — (client fetched `/api/projects` twice) | `99.9ms` | `29.6ms` (0 `/api/projects` browser calls) |
| `GET /projects` | `2,000–4,000ms` | `428.1ms` | `35.7ms` (`unstable_cache` 300s + `cache()`) |
| `GET /about` | — | `19.1ms` | `6.1ms` |
| `GET /api/github-contributions` | `500–1,000ms` every call | `726.9ms` | `10.3ms` (`unstable_cache` 3600s + `s-maxage=3600`) |
| `POST /api/visitor` | `1,500–5,000ms` on every page | `2,480.7ms` (cold DB) | `272.7ms` (single SQL CTE; client fires 1x/session via `requestIdleCallback`) |
- Renders nothing (no heading, no box, no `See all` link) if the list is empty.
