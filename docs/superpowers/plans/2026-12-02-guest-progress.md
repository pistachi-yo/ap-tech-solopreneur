# Progress Without an Account Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Signed-out readers can mark steps complete, bookmark projects and tick checklist items, saved in the browser, and it joins their account silently when they sign in.

**Architecture:** A guarded `localStorage` module (`guestStore`) holds guest progress. The three progress hooks read and write it when there is no user. A module-level merge (`guestMerge`), started by `AuthProvider` the moment a session appears, upserts the guest data into Supabase and clears it; the hooks wait for it before loading from the account.

**Tech Stack:** React 19, TypeScript, Vite, Vitest + Testing Library, Supabase JS.

**Spec:** `docs/superpowers/specs/2026-12-02-guest-progress-design.md`

## Global Constraints

- Free tier only; no new services or dependencies.
- Storage key: `unpicked:guest-progress:v1`. Every storage access is guarded (try/catch), as in `src/hooks/useTextSize.ts`.
- Signed-in behaviour is unchanged.
- A step, bookmark or tick is on if the account or this device says so (union).
- No new banners or prompts inviting sign-up. The existing "Sign in" link in `ContinueCard` stays.
- Sandbox has no `node_modules`: run `npm ci` first. Tests: `npx vitest run <file>`.
- Branch: `feature/guest-progress` from `main`. Commit after each task; never commit to `main`.

## Review Focus

- Storage unavailable or throwing (private mode): the app works for the visit and never crashes.
- Corrupt, old or wrong-typed stored data: treated as empty, never thrown.
- Stale ids (a step, project or checklist item deleted since it was saved): dropped before writing, so they never block the merge or leave it retrying forever.
- Merge fails (offline, RLS, a lookup error): sign-in still completes, local data is kept, the reader sees account data, merge retries next load.
- Sign in while a page is already open: the open page shows the merged result without a reload.
- Double-tap on Mark complete / Bookmark does not double-toggle (signed in or out).

---

### Task 1: Guest store

**Files:**
- Create: `src/lib/guestStore.ts`
- Test: `src/lib/guestStore.test.ts`

**Interfaces:**
- Produces:
  - `GUEST_KEY = 'unpicked:guest-progress:v1'`
  - `interface GuestProgress { steps: Record<number, string>; bookmarks: number[]; checklist: number[] }` (`steps` maps step id to its ISO completed time)
  - `readGuest(): GuestProgress` (never throws; invalid data gives the empty value)
  - `updateGuest(change: (current: GuestProgress) => GuestProgress): void` (read, apply, write; swallows storage errors)
  - `clearGuest(): void`
  - `isGuestEmpty(guest: GuestProgress): boolean`

- [ ] **Step 1: Write failing tests** in `guestStore.test.ts`: `readGuest()` is empty with nothing stored; `updateGuest` then `readGuest` round-trips all three fields; corrupt JSON, a wrong shape (`{"steps": 5}`) and string ids in arrays all read as empty or are filtered to numbers; `clearGuest` empties; with `Storage.prototype.getItem` and `setItem` spied to throw, `readGuest` returns empty and `updateGuest` does not throw.
- [ ] **Step 2: Run** `npx vitest run src/lib/guestStore.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the interface above in `src/lib/guestStore.ts`. Validate on read: keep only numeric keys in `steps` with string values, and finite numbers in the arrays.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `git add src/lib/guestStore* && git commit -m "Add guest progress store"`.

### Task 2: Guest merge on sign-in

**Files:**
- Create: `src/lib/guestMerge.ts`
- Modify: `src/lib/auth.tsx` (call `startMerge` before `setUser` in both the `getSession` result and `onAuthStateChange`, only when a session user exists)
- Test: `src/lib/guestMerge.test.ts`

**Interfaces:**
- Consumes: `readGuest`, `clearGuest`, `isGuestEmpty` (Task 1); `supabase` from `@/lib/supabaseClient`.
- Produces:
  - `startMerge(userId: string): Promise<void>`: does nothing when guest data is empty. Otherwise it first drops stale ids: for each kind, one lookup of the ids that still exist (`pattern_instructions` for steps, `patterns` for bookmarks, `pattern_checklist_items` for checklist items, each `.select('id').in('id', ids)`); an id missing from the result is stale and is never written. A lookup that errors counts as a failed merge. Then it upserts the surviving ids into `instruction_progress` (`{ user_id, instruction_id, completed: true, completed_at }`, `onConflict: 'user_id,instruction_id'`, `ignoreDuplicates: true`), `bookmarks` (`{ user_id, pattern_id }`, `onConflict: 'user_id,pattern_id'`, `ignoreDuplicates: true`) and `checklist_progress` (`{ user_id, item_id, checked: true }`, `onConflict: 'user_id,item_id'`, `ignoreDuplicates: true`); calls `clearGuest()` only if every lookup and upsert succeeded (stale ids are cleared with the rest); never rejects. Verified against the live schema: primary keys `(user_id, instruction_id)`, `(user_id, pattern_id)` and `(user_id, item_id)` exist, so the `onConflict` targets are valid; the foreign keys point at the three parent tables above.
  - `whenMerged(): Promise<void>`: resolves when the latest `startMerge` has settled (immediately when none is running).

- [ ] **Step 1: Write failing tests** with `vi.mock('@/lib/supabaseClient')` exposing `from(table).select().in()` lookups and `from(table).upsert` spies: with guest data, all three upserts are called with the rows above and guest data is cleared afterwards; with a saved step id that the lookup does not return, that id is not upserted and the other ids are, and guest data is still cleared; with empty guest data, no lookup or upsert is called; when a lookup returns `{ error }`, nothing is upserted for that kind and guest data is kept; when one upsert returns `{ error }`, guest data is kept and `startMerge` still resolves; `whenMerged()` resolves only after an in-flight merge settles.
- [ ] **Step 2: Run** `npx vitest run src/lib/guestMerge.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `guestMerge.ts` as specified (a module-level `inflight` promise; run the three upserts with `Promise.all`; skip a table whose list is empty). In `auth.tsx` call `void startMerge(session.user.id)` immediately before each `setUser(session?.user ?? null)` when `session?.user` exists.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Merge guest progress into the account on sign-in"`.

### Task 3: Step progress works signed out

**Files:**
- Modify: `src/hooks/useStepProgress.ts`
- Test: `src/hooks/useStepProgress.test.tsx`

**Interfaces:**
- Consumes: `readGuest`, `updateGuest` (Task 1); `whenMerged` (Task 2).
- Produces: `useStepProgress(stepIds)` keeps its return shape (`completedIds`, `toggle`, `reset`, `error`). Signed out: `completedIds` comes from the guest `steps` that are in `stepIds`; `toggle(id)` flips it in the store with `new Date().toISOString()` as the time; `reset()` removes those ids and resolves `true`. Signed in: the Supabase `load()` first awaits `whenMerged()`.

- [ ] **Step 1: Write failing tests** with `vi.mock('@/lib/auth')` and `vi.mock('@/lib/supabaseClient')`: signed out, `toggle(5)` puts 5 in `completedIds` and in `readGuest().steps`; a fresh `renderHook` after that still has 5; `toggle(5)` again removes it; `reset()` clears only ids in `stepIds` and resolves `true`; ids not in `stepIds` are ignored; signed in, the query does not run until a pending `whenMerged()` resolves.
- [ ] **Step 2: Run** `npx vitest run src/hooks/useStepProgress.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** in the existing hook: replace the `!userId` early-returns with the guest branch; keep the optimistic Supabase path untouched apart from awaiting `whenMerged()` at the start of `load()`. Keep guest state in React state initialised from `readGuest()` so the UI updates on toggle.
- [ ] **Step 4: Run** the test file. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Let signed-out readers mark steps complete"`.

### Task 4: Bookmarks and checklist work signed out

**Files:**
- Modify: `src/hooks/useBookmarks.ts`, `src/hooks/useChecklistProgress.ts`
- Test: `src/hooks/useBookmarks.test.tsx`, `src/hooks/useChecklistProgress.test.tsx`

**Interfaces:**
- Consumes: `readGuest`, `updateGuest`, `whenMerged`.
- Produces: same return shapes as today. Signed out, `useBookmarks().toggle(patternId)` and `useChecklistProgress(ids).toggle(itemId)` persist to the guest store (replacing the in-memory `guestIds` state in the checklist hook); both hooks await `whenMerged()` before their signed-in load.

- [ ] **Step 1: Write failing tests** for each hook, mirroring Task 3: signed-out toggle persists and survives a fresh `renderHook`; toggling twice removes it; the checklist hook only reports ids that are in `itemIds`; signed-in load waits for `whenMerged()`.
- [ ] **Step 2: Run** `npx vitest run src/hooks/useBookmarks.test.tsx src/hooks/useChecklistProgress.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** both hooks as in Task 3.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "Let signed-out readers bookmark and tick checklist items"`.

### Task 5: Remove the sign-in gates in the UI

**Files:**
- Modify: `src/components/reader/StepAction.tsx`, `src/components/patterns/BookmarkButton.tsx` (drop `useAuth`, `useNavigate`, `useLocation` and the redirect; the click calls `onToggle` directly)
- Modify: `src/pages/PatternInstructions.tsx` (`showProgress` no longer requires `user`; `resumeStep`, `mode` and `onRestart` stop checking `user`; keep `signedIn={!!user}` for `ContinueCard`)
- Modify: `src/components/patterns/ContinueCard.tsx` (signed-out line becomes `Your progress is saved on this device. Sign in to keep it on every device.`; the "Sign in" link stays)
- Modify: `src/components/patterns/ProjectOverview.tsx` (hint is always `${checkedCount} of ${checklist.length} ready`; the signed-out note becomes `Tap to tick things off. Your ticks are saved on this device.`)
- Test: update `ContinueCard.test.tsx`, `ProjectOverview.test.tsx`, `StepReader.test.tsx`; add `src/components/reader/StepAction.test.tsx` and `src/components/patterns/BookmarkButton.test.tsx`

**Interfaces:**
- Consumes: hook behaviour from Tasks 3 and 4.
- Produces: none.

- [ ] **Step 1: Write or update failing tests:** `StepAction` and `BookmarkButton` signed out call `onToggle` and do not navigate (render in `MemoryRouter`, assert the location is unchanged); `ContinueCard` with `signedIn: false` shows the new line and the `/sign-in` link; `ProjectOverview` signed out shows `0 of N ready` and the new note; replace any existing test that expects a redirect to `/sign-in` or the old wording.
- [ ] **Step 2: Run** `npx vitest run src/components src/pages`. Expected: FAIL on the new assertions.
- [ ] **Step 3: Implement** the edits listed under Files.
- [ ] **Step 4: Run** `npx vitest run` and `npm run build`. Expected: all PASS, build succeeds.
- [ ] **Step 5: Commit** `git commit -m "Remove sign-in gates from progress and bookmarks"`.

### Task 6: Docs

**Files:**
- Modify: `PRODUCT.md` (the line "Signed-out visitors can read everything. Marking complete and bookmarking need sign-in." now says they work signed out, are saved on this device, and join the account on sign-in), `DESIGN.md` (any text saying progress or ticks are signed-in only, and the signed-out wording above).

- [ ] **Step 1:** `grep -n -i "sign" PRODUCT.md DESIGN.md` and update each statement that is now untrue.
- [ ] **Step 2: Commit** `git commit -m "Docs: progress without an account"`.
