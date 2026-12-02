# Remove accounts from the MVP: short design

Status: approved by the owner on 2026-12-02. Nothing has been built.

## Intent and why
Cut scope for the MVP. The sign-in and registration flow had many dead ends on both the screen and the backend (no password reset, no resend, no confirmation landing, raw error text, and Supabase's built-in email sender only delivers to project team members at 2 emails an hour). Fixing them is more work than the feature is worth for an MVP whose job is "people can follow a project". The owner chose to remove accounts, not fix or hide them.

## Goals
- No sign-in, sign-up, sign-out or account UI anywhere.
- Progress, bookmarks and checklist ticks work exactly as they do for a signed-out reader today: saved in this browser.
- PRODUCT.md and DESIGN.md describe the app as it is after the change.

## Non-goals
- No replacement feature (no export, no share-a-link, no "install to home screen" prompt).
- No database migration. The `bookmarks`, `instruction_progress` and `checklist_progress` tables and their policies stay, unused. Nothing is destroyed, so accounts can come back later.
- No change to how project content is read from Supabase.

## Anti-goals
- Do not add new elements where sign-in used to be.
- Do not lose progress readers already hold in their browser: the guest store's storage key and shape do not change.

## Constraints
- Follow DESIGN.md; stay quiet and cohesive with the reader. Button and copy rules in the project preferences still apply.
- The sandbox cannot build or test; the owner runs `npm run build` and `npm test`.

## Approaches
1. Fix accounts (reset, resend, confirmation landing, plain errors, custom email sending). Most work, plus ongoing email and support cost.
2. Hide accounts: remove the entry points, keep the code dormant. Least work, but dead code that rots.
3. Remove accounts: delete the code and update the docs. Middle effort; the code stays in git history.
Picked: 3, by the owner, to keep MVP scope and upkeep low.

## Accepted trade-off
Progress lives in one browser. It does not follow a reader to another device, and a browser can clear it (as far as we know, Safari may clear a site's saved data after about a week of not visiting it; unverified). The owner accepted this.

## What changes
Delete: `src/lib/auth.tsx` and the `AuthProvider` in `main.tsx`; `src/pages/SignIn.tsx` and the `/sign-in` route; `src/lib/guestMerge.ts` and its test; the account menu and Sign in button in `Header.tsx` (the header keeps the logo and the Projects link).

Simplify: `useBookmarks`, `useChecklistProgress`, `useStepProgress` and `PatternInstructions` keep only the browser-storage path; drop the user, loading and merge branches and the "signing out" comments. Update `guestStore.ts` comments that mention the account. Update or delete tests that mock auth (Header, Landing, StepReader, ProjectOverview, LegacyInstructionsRedirect and the three hook tests).

Copy (my calls, for the owner to check):
- Hero: remove the line "Start without signing in." and put nothing in its place.
- "Nothing to sign up for." band: remove the third row ("Sign in when you like."), leaving two rows; keep the heading, which is still true.
- Project overview: the note becomes "Your progress is saved in this browser." and the rest of it and its Sign in link are dropped. "Browser" is accurate (saved progress is per browser, not per device), and it warns readers about the browser-only trade-off. Any other copy or comment saying "on this device" changes to "in this browser" too.

Docs: PRODUCT.md lines on "with or without an account" and on merging into an account; DESIGN.md Header section (remove Sign in, the Account button and panel, and "sign in" from the top-level pages list), the Landing band and hero note, and the overview note.

## Left to the builder
- The exact wording left after trimming the overview note, and whether any test ids or aria labels referred to accounts.
- The owner turns off new sign-ups in the Supabase dashboard (Authentication settings); this is not in the repo.
- Merge `feature/header-tiers` first: it edits the same DESIGN.md header and overview sections.
