# Progress without an account (short design)

Status: awaiting approval. Nothing is built yet.

## Intent
Nobody should need an account to mark a step complete, bookmark a project or
tick a checklist item. An account is an optional extra for keeping progress
across devices. (Owner: "I don't want to create a barrier for people to mark
steps as complete if they don't want to register.")

## Goals
- Signed-out readers can mark steps complete, bookmark projects and tick
  checklist items, and it is still there after a reload.
- The overview behaves the same for them: progress bar, Continue, Start again.
- On sign-in, what they did on this device joins their account silently.
  A step, bookmark or tick is on if either the account or this device says so.

## Non-goals
- No sync between devices without an account.
- No conflict handling beyond "either side says yes".
- No prompt or banner inviting signed-out readers to register. The existing
  sign-in link stays as it is (my call, to keep with "no barrier").

## Anti-goals
- A reader losing progress when they register, or being sent to /sign-in by
  tapping Mark complete or Bookmark.

## Constraints
- Free tier only; no new services. Storage can be unavailable (private mode),
  so every access is guarded, as in `useTextSize`.
- Signed-in behaviour is unchanged.

## Approaches
- **A. Browser store plus a one-time merge (chosen by owner).** Signed-out
  readers write to `localStorage`; on sign-in the local data is upserted into
  the account, then cleared.
- B. Local-first with background sync: one path for everyone, but needs sync
  state and conflict handling. Too much for this stage.
- C. Anonymous Supabase accounts: a user row per visitor, bot exposure, still
  needs merge code for existing accounts, still lost if the browser is
  cleared. Saves no work.

## Design
- One small module, `src/lib/guestStore.ts`: reads and writes three id sets
  (completed steps with their completed time, bookmarked patterns, checked
  checklist items) under one versioned key (`unpicked:guest-progress:v1`).
  Guarded, tolerant of bad or old data (bad data is treated as empty).
- `useStepProgress`, `useBookmarks`, `useChecklistProgress`: when there is no
  user, read and toggle the guest store instead of doing nothing or sending the
  reader to sign-in. `reset` (Start again) clears the guest steps for that
  project. Signed-in paths unchanged.
- `BookmarkButton` and `StepAction` no longer redirect signed-out readers.
- `PatternInstructions` / `ProjectOverview`: remove the signed-in gates on the
  progress bar, Continue, Start again and the `signedIn` prop, so they work from
  whichever source is active.
- Merge: a `useMergeGuestProgress` hook runs once when a user becomes
  available. It upserts local steps (`instruction_progress`, with the local
  completed time), bookmarks (`bookmarks`, ignoring duplicates) and ticks
  (`checklist_progress`), then clears the local data. Ids whose step, project
  or checklist item no longer exists are dropped first (owner asked for this),
  so they can never block the merge. If any write fails, local
  data is kept and the merge is retried at the next sign-in or page load. The
  hooks then reload from the account.
- Docs: update the `PRODUCT.md` line saying these need sign-in, and the notes in
  `DESIGN.md` that mention signed-in-only progress.

## Left to the builder
- Exact copy and any live-region announcement for failures (there are no new
  visible UI elements planned).
- Whether guest state also updates across open tabs (not required).
- Tests: guest store (round trip, corrupt data, storage unavailable), each
  hook signed out, merge success and failure, and the overview signed out.
