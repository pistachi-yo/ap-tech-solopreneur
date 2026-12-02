# Remove Accounts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Take sign-in, registration and every account feature out of Unpicked, so progress, bookmarks and checklist ticks live only in the reader's browser.

**Architecture:** The three progress hooks keep only their browser-storage path (`guestStore`). Everything that exists to serve accounts (auth provider, sign-in page and route, guest-to-account merge, header account menu, the "Sign in" link) is deleted. Copy and the two design docs are updated to match. Supabase content reads and the database tables are untouched.

**Tech Stack:** React 19, TypeScript, Vite, React Router 8, Tailwind v4, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-02-remove-accounts-design.md` (approved 2026-12-02).

**Sandbox note:** this sandbox has no `node_modules` or network, so `npm test` and `npm run build` cannot run here. Every `Run:` line below is for the owner's environment (or any session that has it). Where it cannot run, say so; never claim a pass.

## Global Constraints

- Work on branch `feature/remove-accounts`. Commit each task; end every commit message with the two trailers `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01EqTUPS5WK9bBrKXxToEBKi`. Push after each commit.
- The guest store key stays `unpicked:guest-progress:v1` (`GUEST_KEY`) and its shape (`steps`, `bookmarks`, `checklist`) does not change. Readers' existing progress must survive.
- No new UI element goes where a removed one was. No replacement note, link or button.
- Saved-progress wording is "in this browser", never "on this device".
- Do not touch the database, `supabase/migrations/`, `src/types/database.ts`, or unused shadcn files in `src/components/ui/`.
- Button and copy rules: text as short as possible; no icons in primary buttons; nothing more prominent or bold than DESIGN.md allows.
- Hook result shapes stay as they are (`error` stays in the result and is always `null`) so no caller changes.

## Review Focus

- Progress a reader already saved in this browser before the change must still show after it (key and shape unchanged). Pinned in Task 1.
- When the browser refuses to store anything (storage full or blocked), ticking and bookmarking still work for the visit. Existing test, kept in Task 1.
- A checklist or step list for one project must not show another project's saved ids, and Start over must clear only this project's steps. Pinned in Task 1.
- A bookmarked or emailed `/sign-in` link must not land on a blank page. Pinned in Task 2 with a catch-all redirect (the one addition beyond the design; easy to drop).
- No leftover mention of signing in, accounts, or "this device" anywhere readers or the docs can see. Pinned in Task 4's sweep.

---

### Task 1: Progress hooks use browser storage only

**Files:**
- Modify: `src/hooks/useBookmarks.ts`, `src/hooks/useChecklistProgress.ts`, `src/hooks/useStepProgress.ts`, `src/lib/guestStore.ts` (comments only)
- Test: `src/hooks/useBookmarks.test.tsx`, `src/hooks/useChecklistProgress.test.tsx`, `src/hooks/useStepProgress.test.tsx`

**Interfaces:**
- Consumes: `readGuest(): GuestProgress`, `updateGuest(change: (current: GuestProgress) => GuestProgress): void`, `GUEST_KEY` from `@/lib/guestStore` (unchanged).
- Produces (signatures unchanged, `error` always `null`):
  - `useBookmarks(): { bookmarkedIds: Set<number>; toggle(patternId: number): Promise<void>; error: string | null }`
  - `useChecklistProgress(itemIds: number[]): { checkedIds: Set<number>; toggle(itemId: number): Promise<void>; error: string | null }`
  - `useStepProgress(stepIds: number[]): { completedIds: Set<number>; toggle(stepId: number): Promise<void>; reset(): Promise<boolean>; error: string | null }`

- [ ] **Step 1: Rewrite the three hook tests for browser-only.** In each file remove the `auth`, `merge` and `queried` hoisted objects, the `vi.mock` calls for `@/lib/auth`, `@/lib/guestMerge` and `@/lib/supabaseClient`, the `auth.user`/`merge`/`queried` resets in `beforeEach`, and the whole "signed in" `describe`. Rename the "signed out" `describe` to the hook's name. Keep the existing tests (toggle and persist, works when storage throws).
- [ ] **Step 2: Add the tests that are missing from those files.** `useBookmarks`: `seeded storage is shown on first render` (set `GUEST_KEY` to `{"steps":{},"bookmarks":[2],"checklist":[]}`, expect `bookmarkedIds.has(2)`). `useChecklistProgress`: `seeded storage is shown` and `ignores ticks that belong to another project` (store holds `[5, 99]`, hook given `[5]`, expect `checkedIds` equals `{5}`). `useStepProgress`: `seeded storage is shown`, `ignores steps of another project`, and `reset clears only this project's steps` (store holds steps 10 and 99, hook given `[10]`, after `reset()` the store still has 99 and not 10).
- [ ] **Step 3: Run the three files; expect failure.**
  Run: `npx vitest run src/hooks/useBookmarks.test.tsx src/hooks/useChecklistProgress.test.tsx src/hooks/useStepProgress.test.tsx`
  Expected: FAIL with `useAuth must be used inside <AuthProvider>`.
- [ ] **Step 4: Implement the three hooks.** Remove the `useAuth`, `whenMerged` and `supabase` imports, the `loadedIds` state, the `userId` branches, the load effects, the "signing out" re-read effects and the `pending` refs. State starts from `readGuest()` (`bookmarks`, `checklist`, `steps`); `toggle` sets state first and then calls `updateGuest`, as the signed-out branch does today. Keep the existing `useMemo` filtering to the project's own ids. `reset` returns `false` for an empty list, otherwise clears only this project's steps and returns `true`. `error` is `null`.
- [ ] **Step 5: Update `guestStore.ts` comments.** The header comment drops "It joins the account when they sign in (see guestMerge.ts)" and says progress is kept in this browser.
- [ ] **Step 6: Run the three files; expect pass.**
  Run: `npx vitest run src/hooks/useBookmarks.test.tsx src/hooks/useChecklistProgress.test.tsx src/hooks/useStepProgress.test.tsx`
  Expected: PASS.
- [ ] **Step 7: Commit.**
  ```bash
  git add src/hooks src/lib/guestStore.ts
  git commit -m "refactor: progress hooks use browser storage only"
  ```

### Task 2: Remove sign-in, the account UI and the merge

**Files:**
- Delete: `src/lib/auth.tsx`, `src/pages/SignIn.tsx`, `src/lib/guestMerge.ts`, `src/lib/guestMerge.test.ts`
- Modify: `src/main.tsx`, `src/App.tsx`, `src/components/landing/Header.tsx`, `src/components/patterns/ContinueCard.tsx`, `src/pages/PatternInstructions.tsx`
- Test: `src/components/landing/Header.test.tsx`, `src/components/patterns/ContinueCard.test.tsx`, new `src/App.test.tsx`; remove the `@/lib/auth` mock from `src/components/patterns/ProjectOverview.test.tsx`, `src/components/patterns/LegacyInstructionsRedirect.test.tsx`, `src/pages/StepReader.test.tsx`, `src/pages/Landing.test.tsx`

**Interfaces:**
- Consumes: Task 1's hooks (no longer import auth or merge).
- Produces: `Header(): JSX.Element` with no auth; `ContinueCard` props without `signedIn`; a catch-all route that redirects any unknown path to `/`.

- [ ] **Step 1: Rewrite `Header.test.tsx`** to one `describe('Header')` with no mock: `has the logo home and a Projects link` (links `Unpicked home` to `/` and `Projects` to `/projects`), `has no Sign in link` and `has no Account button`.
- [ ] **Step 2: Rewrite the `ContinueCard.test.tsx` note tests.** Replace the signed-in/signed-out tests with: `shows "Your progress is saved in this browser." under the band, outside the Continue region` (for modes `start`, `continue`, `again`), `has no Sign in link`, and keep `puts nothing between Continue and Start over` (the band does not contain the note). Remove every `signedIn` prop from `setup` calls.
- [ ] **Step 3: Add `src/App.test.tsx`.** Mock `@/lib/supabaseClient` with `supabaseMock` as `Landing.test.tsx` does; `window.history.pushState({}, '', '/sign-in')`; render `<App />`; `await waitFor` that `window.location.pathname` is `/`.
- [ ] **Step 4: Run the three; expect failure.**
  Run: `npx vitest run src/components/landing/Header.test.tsx src/components/patterns/ContinueCard.test.tsx src/App.test.tsx`
  Expected: FAIL (Header still asks for auth, note still says "device" with a link, `/sign-in` still routes to a page).
- [ ] **Step 5: Implement.** `Header.tsx`: delete `AccountMenu`, the `useAuth` call and the Sign in button; keep the logo link and the Projects NavLink; update the file comment. `ContinueCard.tsx`: drop the `signedIn` prop, the `useLocation` and `Link to="/sign-in"`; the note under the band is always "Your progress is saved in this browser." with no link. `PatternInstructions.tsx`: remove `useAuth` and `signedIn={!!user}`; change the "from the account or, signed out, this browser" comment. `main.tsx`: remove `AuthProvider`. `App.tsx`: remove the `SignIn` import and route; add `<Route path="*" element={<Navigate to="/" replace />} />`. Delete the four files listed above.
- [ ] **Step 6: Remove the auth mocks** (`vi.mock('@/lib/auth', ...)`, and the `signedIn`/`auth.user` variables and their uses) from `ProjectOverview.test.tsx`, `LegacyInstructionsRedirect.test.tsx`, `StepReader.test.tsx` and `Landing.test.tsx`. In `ProjectOverview.test.tsx` delete the `counts the items that are ready when signed in` test and the `/saved on this device/` assertion; in `StepReader.test.tsx` drop the `/sign-in` route and the `auth.user` lines, keeping the "mark a step complete without leaving the page" test.
- [ ] **Step 7: Run the whole suite and the build.**
  Run: `npm test && npm run build`
  Expected: all tests PASS and the build succeeds with no reference to the deleted files.
- [ ] **Step 8: Commit.**
  ```bash
  git add -A src
  git commit -m "feat: remove sign-in and accounts"
  ```

### Task 3: Landing copy

**Files:**
- Modify: `src/components/landing/Hero.tsx`, `src/components/landing/LandingSections.tsx`
- Test: `src/pages/Landing.test.tsx`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: a hero without the "Start without signing in." line; a "Nothing to sign up for." band with exactly two rows.

- [ ] **Step 1: Update `Landing.test.tsx`.** Replace `is not about one project and says you can start without signing in` with `is not about one project and has no sign-in line` (no `/Cat Kicker/`, no `/Start without signing in/`). Add `the band has two facts and no sign-in fact`: `Read everything.` and `Keep your place.` present, `Sign in when you like.` absent, heading `Nothing to sign up for.` still present. Fix any existing assertion that expects three facts.
- [ ] **Step 2: Run it; expect failure.**
  Run: `npx vitest run src/pages/Landing.test.tsx`
  Expected: FAIL on the new assertions.
- [ ] **Step 3: Implement.** `Hero.tsx`: remove the `<p>` "Start without signing in." and fix the file comment about "a line saying no account is needed". `LandingSections.tsx`: delete the third entry of `FACTS`; the body of "Keep your place." becomes `Ticks, bookmarks and progress save in this browser.`
- [ ] **Step 4: Run it; expect pass.**
  Run: `npx vitest run src/pages/Landing.test.tsx`
  Expected: PASS.
- [ ] **Step 5: Commit.**
  ```bash
  git add src/components/landing src/pages/Landing.test.tsx
  git commit -m "feat: drop sign-in wording from the home page"
  ```

### Task 4: Docs and final sweep

**Files:**
- Modify: `PRODUCT.md`, `DESIGN.md`

**Interfaces:**
- Consumes: the final wording of Tasks 2 and 3.
- Produces: docs that match the app.

- [ ] **Step 1: Update `PRODUCT.md`.** The "Tracks your place" line says progress, bookmarks, checklist ticks and "continue at step N" are saved in the reader's browser, with no accounts; the "Signed-out visitors can read everything…" line becomes the same promise without "merged into their account" or "sign in"; the stack line says Supabase for data, not "auth and data".
- [ ] **Step 2: Update `DESIGN.md`.** Header section: remove the Sign in button, the Account button and its panel, and "sign in" from the list of top-level pages, leaving the logo and the Projects link. Landing section: remove the hero note "Start without signing in." and the third band row, and make the band "two rows". Project overview section: the note is "Your progress is saved in this browser." with no link.
- [ ] **Step 3: Sweep for leftovers.**
  Run: `grep -rniE "sign in|signed in|signed-out|sign-in|signing in|useAuth|guestMerge|this device|on every device" src PRODUCT.md DESIGN.md`
  Expected: no output. A match is read and either fixed or justified in the commit message ("Nothing to sign up for." is allowed; it says "sign up").
- [ ] **Step 4: Commit and push.**
  ```bash
  git add PRODUCT.md DESIGN.md
  git commit -m "docs: describe the app without accounts"
  git push origin feature/remove-accounts
  ```
