# Step Reader Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the long scrolling step list with a one-step-at-a-time reader at `/projects/<project-slug>/instructions/<step_number>`, with pinned progress and neighbour snippets, collapsible Why/Tip/Watch out boxes, text-size control, tap-to-enlarge photos and a screen wake lock.

**Architecture:** The existing instructions page becomes an overview (checklist, stages, Start/Continue). A new `StepReader` page renders one step chosen by URL. Pure logic (slugs, step lookup, navigation) lives in `src/lib/` and is unit tested; presentational components take data by props; hooks stay at page level. One layout component switches between phone and split layouts by container query.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind 4, shadcn/ui, Lucide, react-router 8, Supabase. New dev dependencies for tests only: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`.

**Spec:** `docs/superpowers/specs/2026-12-01-step-reader-design.md` (read it first; this plan only records decisions the spec leaves open).

## Global Constraints

- Free tiers only; no new runtime dependencies. Photo viewer uses the native `<dialog>` element.
- Brand tokens only: `chestnut-primary #953623`, `chestnut-900 #32120c`, `chestnut-tertiary #ffece8`, `mushroom-primary #846e5c`; headings `font-heading` (Playfair Display), body `font-sans` (Plus Jakarta Sans).
- Body text sizes: 16, 18 (default), 22px; step title 26px phone / 30px tablet; body on tablet 20px at default.
- Touch targets at least 44px; visible focus rings; respect `prefers-reduced-motion`; WCAG AA minimum, AAA for body text.
- URL: `/projects/:slug/instructions` (overview) and `/projects/:slug/instructions/:step` (`step` = `pattern_instructions.step_number`). Old `/projects/:id/instructions` (numeric id) must redirect.
- Mark complete never changes the current step. All Why/Tip/Watch out boxes start expanded on every step visit.
- Experienced mode hides Why, Tip, Watch out and Learn more.
- Do not drop `pattern_instructions.why`; stop reading it.
- Commit only when the owner asks. Where a step says "Commit", stage the files and show the message but wait for the owner's go-ahead.

## Review Focus

1. Step param is `0`, `-1`, `abc`, `15.5` or beyond the last step: show not-found with a link to the overview, never crash or show a blank page.
2. Project with no stages (Scrunchie): reader works and omits the stage name.
3. Signed-out reader taps Mark complete: goes to sign-in and returns to the same reader URL.
4. Step with no photo or a photo that fails to load: no image block, no enlarge control, no thumbnail strip.
5. `localStorage` throws or `navigator.wakeLock` is missing/rejects: reader works, no error shown.

---

## File Structure

- Create `src/lib/slug.ts`, `src/lib/stepNav.ts`: pure helpers.
- Create `src/lib/textSize.ts`: sizes and storage; `src/hooks/useTextSize.ts`; `src/hooks/useWakeLock.ts`.
- Create `src/components/reader/`: `ReaderBar.tsx`, `TextSizeControl.tsx`, `StepSnippet.tsx`, `StepNotes.tsx`, `StepPhoto.tsx`, `StepReaderView.tsx`.
- Create `src/pages/StepReader.tsx`, `src/components/patterns/LegacyInstructionsRedirect.tsx`.
- Modify `src/pages/PatternInstructions.tsx` (becomes overview), `src/components/patterns/ProjectOverview.tsx` (stage rows link to first step), `src/components/patterns/PatternCard.tsx`, `src/App.tsx`, `src/hooks/usePatternSteps.ts`, `src/pages/Resource.tsx` (only if needed), `src/types/database.ts` (regenerated).
- Delete `src/components/patterns/StepCard.tsx`, `StepSection.tsx` once unused (Task 8).
- Tests sit beside their files as `*.test.ts(x)`.

---

### Task 1: Test tooling and pure step helpers

**Files:**
- Modify: `package.json`, `vite.config.ts` (add `test` block: jsdom environment, setup file, globals off)
- Create: `src/test/setup.ts`, `src/lib/slug.ts`, `src/lib/stepNav.ts`
- Test: `src/lib/slug.test.ts`, `src/lib/stepNav.test.ts`

**Interfaces:**
- Produces:
  - `slugify(name: string): string`
  - `parseStepParam(param: string | undefined): number | null` (whole positive integers only)
  - `stepPath(slug: string, stepNumber: number): string` → `/projects/${slug}/instructions/${stepNumber}`
  - `overviewPath(slug: string): string`
  - `locateStep(steps: PatternStep[], stepNumber: number): { index: number; prev: PatternStep | null; next: PatternStep | null } | null` (steps sorted by `step_number`)
  - `firstUnfinished(steps: PatternStep[], completedIds: Set<number>): PatternStep | null`

- [ ] **Step 1: Write failing tests** with these assertions: `slugify('Cat Kicker Toy') === 'cat-kicker-toy'`; `slugify('  Scrunchie! ') === 'scrunchie'`; `parseStepParam` returns `15` for `'15'` and `null` for `undefined`, `'0'`, `'-1'`, `'abc'`, `'15.5'`, `'015'`; `locateStep` returns `null` for a number not in the list, `prev: null` at the first step and `next: null` at the last; `firstUnfinished` returns the lowest-numbered step not in `completedIds`, and `null` when all are complete.
- [ ] **Step 2: Install dev dependencies and run** `npx vitest run` → FAIL (modules missing).
- [ ] **Step 3: Implement** the helpers. `locateStep` navigates by position in the array, not by arithmetic on step numbers.
- [ ] **Step 4: Run** `npx vitest run` → PASS. Add `"test": "vitest run"` to scripts.
- [ ] **Step 5: Commit** `test: add vitest and step navigation helpers`

### Task 2: Database changes (on a Supabase branch first)

**Files:** none in the repo except regenerated `src/types/database.ts`. Apply with the Supabase MCP tools (`create_branch`, `apply_migration`, `execute_sql`, `generate_typescript_types`).

**Interfaces:**
- Produces tables/columns: `patterns.slug text unique not null` with check `slug ~ '^[a-z0-9-]+$' and slug ~ '[a-z]'`; `step_notes(id bigint identity pk, instruction_id bigint not null references pattern_instructions(id) on delete cascade, kind text not null check (kind in ('why','tip','watch_out')), body text not null, position int not null default 0)` with read policy for anon and authenticated matching `pattern_instructions`' policy, no write policies; unique `(pattern_id, step_number)` on `pattern_instructions`.
- Types: `Tables<'step_notes'>`; add `export type StepNote = Omit<Tables<'step_notes'>, 'kind'> & { kind: 'why' | 'tip' | 'watch_out' }` and `Pattern` now includes `slug`.

- [ ] **Step 1: Verify the data first.** Run via `execute_sql`: duplicate `(pattern_id, step_number)` rows and the step numbers per pattern. Expected: no duplicates. If any exist, stop and report to the owner.
- [ ] **Step 2: Create a branch** and apply the migration there: add and backfill `slug` (`cat-kicker-toy`, `scrunchie`) before setting not null; create `step_notes`; copy every non-null, non-empty `why` into a `step_notes` row (`kind = 'why'`, `position = 0`); add the unique constraint.
- [ ] **Step 3: Verify on the branch:** `select count(*)` of `why` rows equals count of steps with a non-empty `why`; anon role can select `step_notes` and cannot insert; run `get_advisors` (security) and expect no new warnings for `step_notes`.
- [ ] **Step 4: Merge the branch** (or apply to the live project if branching is unavailable) only after the owner confirms the verification output; regenerate `src/types/database.ts` and add the `StepNote` alias.
- [ ] **Step 5: Run** `npm run build` → success (the new types compile). Commit `feat: add pattern slug and step_notes`.

### Task 3: Load notes and resolve projects by slug

**Files:** Modify `src/hooks/usePatternSteps.ts`; Test: `src/hooks/usePatternSteps.test.tsx` (mock `@/lib/supabaseClient`).

**Interfaces:**
- Consumes: Task 2 types.
- Produces: `usePatternSteps(slug: string | null)` (was numeric id). Result gains `notes: Map<number, StepNote[]>` keyed by step id, ordered why → tip → watch_out then `position`. The `why` column is no longer read.

- [ ] **Step 1: Write the failing test:** with mocked responses, `notes.get(stepId)` returns the notes in kind order `['why','tip','watch_out']`; `notFound` is true for an unknown slug; a failed notes query sets `error`.
- [ ] **Step 2: Run** `npx vitest run src/hooks/usePatternSteps.test.tsx` → FAIL.
- [ ] **Step 3: Implement.** Look up the pattern by `slug` first, then load the rest with its id, adding one `step_notes` query `in('instruction_id', stepIds)`.
- [ ] **Step 4: Run** the test → PASS. **Step 5: Commit** `feat: load step notes and look up projects by slug`.

### Task 4: Routes, legacy redirect and overview

**Files:** Modify `src/App.tsx`, `src/pages/PatternInstructions.tsx`, `src/components/patterns/ProjectOverview.tsx`, `src/components/patterns/PatternCard.tsx`; Create `src/components/patterns/LegacyInstructionsRedirect.tsx`; Test: `src/components/patterns/ProjectOverview.test.tsx`, `src/components/patterns/LegacyInstructionsRedirect.test.tsx`.

**Interfaces:**
- Consumes: `stepPath`, `overviewPath`, `firstUnfinished`, `usePatternSteps(slug)`.
- Produces routes: `/projects/:slug/instructions` → `PatternInstructions` (renders `LegacyInstructionsRedirect` when `:slug` is all digits), `/projects/:slug/instructions/:step` → `StepReader` (Task 5).
- `LegacyInstructionsRedirect({ id }: { id: number })`: looks up the pattern's slug by id; with hash `#step-<instructionId>` it redirects (replace) to that step's reader path, else to the overview; unknown id shows not-found.
- `ProjectOverview` gains props `slug: string` and each stage row links to the stage's first step via `stepPath`.

- [ ] **Step 1: Write failing tests:** stage row for a stage whose first step is 8 has `href` `/projects/cat-kicker-toy/instructions/8`; the legacy redirect sends `/projects/1/instructions#step-42` to `/projects/cat-kicker-toy/instructions/<step_number of id 42>`; unknown id renders "We couldn’t find that project".
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** The overview keeps the header, checklist, skills and progress panel; remove the step cards and `StepSection` usage; add **Start** (no progress, or signed out) / **Continue at step N** / **Start again** (all complete, opens step 1, resets nothing) button to `stepPath(slug, firstUnfinished(...)?.step_number ?? first)`. `PatternCard`'s link uses the slug.
- [ ] **Step 4: Run** `npx vitest run` and `npm run build` → PASS. **Step 5: Commit** `feat: overview page and slug routes`.

### Task 5: Reader page, navigation and layout

**Files:** Create `src/pages/StepReader.tsx`, `src/components/reader/StepSnippet.tsx`, `src/components/reader/StepReaderView.tsx`; Test: `src/pages/StepReader.test.tsx`, `src/components/reader/StepReaderView.test.tsx`.

**Interfaces:**
- Consumes: Task 1 helpers, Task 3 hook, `useStepProgress`, `StepToggle` (unchanged).
- Produces: `StepSnippet({ direction: 'prev' | 'next'; step: PatternStep; completed: boolean; onSelect: () => void })` (a `<button>` with full text). `StepReaderView` props: `{ step, prev, next, position: number, total: number, stageTitle: string | null, completed, onToggle, onBack, onNext, children }` where children are the card body slots passed by later tasks; it lays out pinned top (bar slot + prev snippet), scrolling middle, pinned bottom (next snippet + Mark complete), switching to the split layout with an `@container` query at about 768px.
- `StepReader` sets `document.title` to `Step N: <title> · <project>`, moves focus to the step heading on every step change, binds ArrowLeft/ArrowRight to Back/Next when focus is not inside an input, textarea, select or button, and on the last step shows "Back to overview" in place of the next snippet.

- [ ] **Step 1: Write failing tests:** for step param `'999'`, `'0'` and `'abc'` the page shows the not-found state with a link to the overview; tapping Mark complete leaves the URL unchanged; Next goes to `/projects/cat-kicker-toy/instructions/16`; on step 1 Back is disabled; on the last step Next is replaced by a link to the overview; signed out, Mark complete navigates to `/sign-in` with `state.from === '/projects/cat-kicker-toy/instructions/15'`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** the page and view. Progress text and Next/Back use the step's array position, not its number. Stage name comes from `step.section_id` (omit when null or the project has no stages).
- [ ] **Step 4: Run** `npx vitest run` → PASS. **Step 5: Commit** `feat: step reader page`.

### Task 6: Progress bar, mode toggle and text size

**Files:** Create `src/lib/textSize.ts`, `src/hooks/useTextSize.ts`, `src/components/reader/ReaderBar.tsx`, `src/components/reader/TextSizeControl.tsx`; Modify `StepReader.tsx` to mount them; Test: `src/lib/textSize.test.ts`, `src/components/reader/ReaderBar.test.tsx`.

**Interfaces:**
- Produces: `type TextSize = 'sm' | 'md' | 'lg'` with pixel map `{ sm: 16, md: 18, lg: 22 }`; `useTextSize(): [TextSize, (s: TextSize) => void]` (default `'md'`, guarded `localStorage` key `unpicked:text-size`, same pattern as `useExperiencedMode`).
- `ReaderBar({ position, total, stageTitle, percent, experienced, onExperiencedChange, textSize, onTextSizeChange, overviewHref })` renders "Step N of M · <stage>" (stage omitted when null), the percentage, the existing `ModeToggle`, the Aa control, an overview link, and the existing `Progress` with an `aria-label`. Body text, title and extras take their size from the chosen `TextSize` via a CSS variable `--reader-text` set on the reader root.

- [ ] **Step 1: Write failing tests:** `useTextSize` returns `'md'` when `localStorage.getItem` throws and does not throw on `setItem` failure; the bar shows `Step 15 of 22 · Sew the toy`, and `Step 15 of 22` with no separator when `stageTitle` is null; choosing `lg` sets `--reader-text` to `22px`.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS. **Step 5: Commit** `feat: reader progress bar and text size`.

### Task 7: Collapsible notes and Learn more

**Files:** Create `src/components/reader/StepNotes.tsx`; Modify `StepReader.tsx`; Test: `src/components/reader/StepNotes.test.tsx`.

**Interfaces:**
- Produces: `StepNotes({ notes: StepNote[]; links: StepLink[]; experienced: boolean; returnTo: string })`. Each note is a box with a button (`aria-expanded`) labelled Why, Tip or Watch out; all start expanded; a "Collapse all" / "Show all" button (one button whose label reflects current state) appears only when there are 2 or more notes; resets whenever the `notes` prop changes. In experienced mode it renders nothing (no notes, no links). Learn more links use `state={{ from: returnTo }}` with `returnTo` the reader path.

- [ ] **Step 1: Write failing tests:** with three notes all `aria-expanded="true"` initially; "Collapse all" sets all to `"false"` and the button becomes "Show all"; one note → no show/collapse button; zero notes and zero links → renders nothing; `experienced` → renders nothing; a Learn more link carries `state.from` equal to the reader path.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** Style per spec: coloured left bar and uppercase label for each kind with AA-passing label colours; body text larger than note text. **Step 4: Run** → PASS. **Step 5: Commit** `feat: collapsible step notes`.

### Task 8: Photo, enlarge viewer and thumbnail strip; remove old cards

**Files:** Create `src/components/reader/StepPhoto.tsx`; Modify `StepReader.tsx`; Delete `StepCard.tsx`, `StepSection.tsx` after confirming no imports remain; Test: `src/components/reader/StepPhoto.test.tsx`.

**Interfaces:**
- Produces: `StepPhoto({ src: string | null; alt: string; credit: string | null; onPhotoVisibilityChange: (visible: boolean) => void })`: 4:3 image with an "Enlarge" button opening a native `<dialog>` (full-screen image, Close button, Escape closes, shows the credit, returns focus to the opener, pinch-zoom enabled via `touch-action: pinch-zoom`). The reader shows a pinned thumbnail strip ("Step N photo · Tap to enlarge") under the previous snippet when `visible` is false.

- [ ] **Step 1: Write failing tests:** `src` null renders nothing and never calls `onPhotoVisibilityChange(false)`; an `onError` on the image removes the image block and the enlarge button; clicking Enlarge opens the dialog and Close restores focus to the Enlarge button; the credit appears in the dialog.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement** visibility with `IntersectionObserver` (feature-checked). **Step 4: Run** `npx vitest run`, `npm run lint`, `npm run build` → PASS. **Step 5: Commit** `feat: reader photo and enlarge viewer`.

### Task 9: Screen wake lock

**Files:** Create `src/hooks/useWakeLock.ts`; mount in `StepReader.tsx`; Test: `src/hooks/useWakeLock.test.tsx`.

**Interfaces:** Produces `useWakeLock(): void`.

- [ ] **Step 1: Write failing tests:** with no `navigator.wakeLock`, mounting does nothing and does not throw; with a fake that resolves, it requests `'screen'` on mount and calls `release()` on unmount; when `request` rejects, nothing is thrown or shown; when `visibilitychange` fires to visible it requests again.
- [ ] **Step 2: Run** → FAIL. **Step 3: Implement.** **Step 4: Run** → PASS. **Step 5: Commit** `feat: keep screen awake in reader`.

### Task 10: Accessibility and end-to-end check

**Files:** Modify any component that fails the checks; no new files.

- [ ] **Step 1:** Run `npm run lint`, `npx vitest run`, `npm run build`; all must pass.
- [ ] **Step 2: Manual run** with `npm run dev` against the Supabase branch or live data, at 375px, 768px and 1280px, with text size 22px and browser zoom 200%: progress bar, both snippets and Mark complete stay on screen on a step with five sentences and three notes; no horizontal scroll; keyboard Tab order is bar, previous, content, next, Mark complete; arrow keys move steps; focus lands on the step heading after Next.
- [ ] **Step 3: Check** with `prefers-reduced-motion: reduce` that no animation plays, and confirm contrast of note labels with a contrast tool (AA minimum, AAA body text).
- [ ] **Step 4: Check the flows:** signed-out Mark complete → sign in → back on the same step; Learn more → resource → "Back to the project" returns to the same step; old `/projects/1/instructions#step-<id>` link redirects; a project with no stages (Scrunchie) works.
- [ ] **Step 5: Report** results to the owner; commit fixes `fix: reader accessibility and flow issues` only when asked.

---

## Self-Review

- **Spec coverage:** routes/redirect (4), data/notes/slug (2, 3), overview and Start/Continue (4), pinned bar/snippets/stay-put/last-step/focus/keyboard (5), progress bar, mode toggle, text size (6), collapsible notes and Learn more (7), photo and thumbnail strip and enlarge (8), wake lock (9), accessibility and flows (10), tablet split in `StepReaderView` (5). Tip/Watch out wording is supplied by the owner later; boxes do not render until rows exist.
- **Types:** `StepNote`, `StepLink`, `TextSize`, `locateStep` and the path helpers are defined once (Tasks 1, 2, 6) and used with the same names later.
- **Review Focus lines** are tested in Task 5 (1, 3), Task 4/5 (2: stage name omission asserted in Task 6's bar test), Task 8 (4), Tasks 6 and 9 (5).
