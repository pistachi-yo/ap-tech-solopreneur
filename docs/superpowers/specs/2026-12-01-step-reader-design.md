# Step reader: one-step-at-a-time instructions (design)

Date: 2026-12-01
Status: awaiting owner approval
Builds on: `2026-11-27-cat-kicker-instructions-design.md` (overview, sections, resources, progress) and `2026-11-12-pattern-pages-design.md`.
Mockups (private): https://claude.ai/artifact/WJeJvmr5XAScd7wJ6M1f2P

## Intent and why

People follow these instructions while sewing, glancing at a phone, tablet or laptop between seams. Today every step is a card in a long scrolling list with a small photo, so it is hard to read at a glance and hard to tell where you are. The goal is a step reader where the **current step is large, easy to read from a distance, paired with its photo, and the reader always knows their place**: how far through they are, what they just did and what comes next.

## Goals

- Read one step at a time, with the photo, a prominent instruction, and optional extras that never outweigh the instruction.
- Always show place: a progress bar, the previous step and the next step as one-line snippets, all pinned on screen.
- Stay on the current step until the reader chooses to move. Marking complete does not advance.
- Work well on phone (primary), tablet and laptop. Tablet and laptop use a split layout with a large fixed photo.
- Keep WCAG AA, and AAA where practicable (contrast, target size, focus, reduced motion, text resize).
- Reuse the project's brand (chestnut, mushroom, Playfair Display headings, Plus Jakarta Sans body) and shadcn/Tailwind setup.

## Non-goals

- No change to resource pages, the "What you'll need" checklist, sign-in, bookmarks or the pattern list.
- No offline mode, no step timers, no audio or video.
- No authoring tools. Step content is edited in Supabase as today.
- No new photography is produced. Steps without a photo show no image block (as the 2026-11-27 spec says).

## Anti-goals (a failure even if it works)

- The extras (Why, Tip, Watch out) competing with the instruction text for attention.
- The reader losing their place, or the Mark complete / Next controls being pushed off screen by a long step.
- Anything that moves the reader to another step without them tapping.
- Dense, busy chrome. The page should still feel elegant and calm.

## Constraints

- Stack as in the project instructions: React, TypeScript, Vite, shadcn/ui, Tailwind, Lucide, Supabase, Vercel. Free tiers only.
- Existing hooks stay: `usePatternSteps`, `useStepProgress`, `useChecklistProgress`, `useExperiencedMode`. The reader reuses them.
- Existing routing is `/projects/:id/instructions` and resource pages return to `#step-<id>`.

## Approaches considered

1. **Overview page plus a step reader (chosen).** The existing instructions page becomes the overview. A Start or Continue button opens a reader that shows one step per URL. Back/Next, the snippets and the browser back button all work, and steps can be linked to.
2. **One page with the reader embedded.** Less routing, but sticky bars fight the header and overview as the page scrolls, and it feels cramped on a phone. Rejected.
3. **Keep the long scrolling list with a sticky bar.** Smallest change, but staying put until Next does not fit a scrolling list and snippets would jump with the scroll. Rejected.

The owner chose approach 1.

## The design

### Routes

- `/projects/:slug` is not used. The project overview stays at `/projects/:slug/instructions`.
- The reader is at `/projects/:slug/instructions/:step`, where `:slug` is the project name as a URL slug (for example `cat-kicker-toy`) and `:step` is the step's number within that project (for example `15`).
- The old `/projects/:id/instructions` numeric URL redirects to the slug URL, so existing links and bookmarks keep working.
- An unknown slug or step shows the existing friendly not-found, with a link back to the overview.
- Coming-soon projects still never show steps, even via a direct URL.

### Data

- `patterns` gets a unique, non-null `slug` (from the name, lowercase, hyphens). The two existing patterns are backfilled.
- Step number in the URL is `pattern_instructions.step_number`. Reordering steps changes links; accepted.
- Extras move to a new table, `step_notes`: `id`, `step_id` (FK to the step), `kind` (`why`, `tip` or `watch_out`), `body`, `position`. A step can have any number of each kind. The existing `pattern_instructions.why` text is migrated into `step_notes` as `why` rows, then the column is no longer read. (Builder: the migration order and whether to drop the old column are yours to decide; no data may be lost.)
- RLS follows the existing read-only-for-everyone pattern used for steps.

### Overview page (existing, lightly changed)

- Keeps "What you'll need", skills, and the four stage list with "n of m done".
- Stage rows link to the first step of the stage.
- A **Start** button (no progress yet) or **Continue at step N** (progress exists) sits near the top and opens the reader at the first unfinished step. "First unfinished" is the lowest step number not marked complete. If everything is complete, it opens step 1 with a "Start again" label; nothing is reset.
- The step list is no longer rendered as cards here.
- Signed-out readers can read the whole reader; marking complete sends them to sign in, as today. Progress is only stored for signed-in users, so Continue shows only for them.

### Reader: shared behaviour

- One current step at a time. **Next** and **Back** move one step; the previous and next snippets are also tappable and do the same. Back on step 1 and Next on the last step are disabled; the last step's Next area becomes "Back to overview".
- **Mark complete** toggles completion and does not move the reader. (Owner decision.)
- Browser back goes to the previous step visited; the document title and focus update on each move (focus goes to the step heading) so screen readers announce the change.
- A resume shortcut: opening the page at a step that is not the first unfinished one does nothing special; the overview carries the "Pick up where you left off" shortcut.
- The progress bar is overall progress across all steps, reusing the existing completion state, with text "Step N of M · <stage name>".
- Experienced mode (existing toggle) hides Why, Tip, Watch out and Learn more, as today. The mode toggle sits in the reader's pinned top bar.
- "Learn more" resource links stay, shown below the extras as a list of links, and resource pages still return to the exact step.
- A header control returns to the overview.

### Reader: phone layout (primary)

Top to bottom, pinned parts marked (P):

```
(P) progress bar: "Step 15 of 22 · Sew the toy", % , Aa text-size control, overview link
(P) previous snippet: ✓ 14 Pin right sides together          (tap = Back)
    ── scrolling area ──────────────────────────────
    card: photo (4:3, tap to enlarge) / "Step 15" / title / body (18px)
          Show all · Collapse all     (only if the step has 2+ extras)
          ▾ Why  ▾ Tip  ▾ Watch out   (collapsible boxes)
          Learn more links
(P) next snippet: Next › 16 Sew the second long side           (tap = Next)
(P) actions: Mark complete
```

- Only the scrolling area scrolls, so a step with long text keeps the progress bar, both snippets and Mark complete on screen.
- Once the photo scrolls out of view, a thin thumbnail strip ("Step 15 photo, tap to enlarge") pins under the previous snippet.
- Tap-to-enlarge opens the photo full screen with pinch-to-zoom, a Close button, Escape to close, the image credit, and returns focus to where the reader was. Failed image loads show no image block.
- The body text is the largest and darkest text on the card. Why/Tip/Watch out are smaller (15px at default) with a coloured left bar and an uppercase label; label text colours must pass contrast on white.
- Extras are collapsible boxes (button with `aria-expanded`). **All are expanded by default** on every step visit; Show all / Collapse all acts on the current step's boxes. A box only exists if the step has that kind. Whether collapse choices persist across steps is left to the builder (default: reset each step).
- "Pick up where you left off" shortcut: see overview. The current step is already in the URL, so a refresh stays on the step.

### Reader: tablet and laptop layout

Split screen from a container width of about 768px: the photo and step label are fixed on the left (about 45%), and the right side holds the pinned progress bar, previous snippet, the current step (title 30px, body 20px, extras), the next snippet and Mark complete. No explanatory help text. It is the same component as the phone layout, laid out by container query, not a separate page. A screen narrower than the split breakpoint uses the phone layout.

### Text size

- Three sizes: 16, 18 (default) and 22px for the body text; headings and extras scale proportionally. Controlled by an **Aa** button in the progress bar that opens a three-option segmented control.
- Remembered on the device (guarded localStorage, like `useExperiencedMode`).
- The layout must not break at 22px or at 200% browser zoom.

### Screen stays awake

- While the reader is open, request a screen wake lock (`navigator.wakeLock`), release it on leaving, and request it again when the tab becomes visible. Where unsupported or refused, do nothing and show no error.

### Accessibility

- Contrast AAA for body text on white and on chestnut-primary, AA at minimum for coloured labels and the progress bar; none of the information is conveyed by colour alone.
- Touch targets at least 44px, visible focus rings, keyboard Next/Back (arrow keys when focus is not in a control), reduced motion respected (no animated bar fill or fades when set).
- The progress bar uses the existing shadcn `Progress` with a text equivalent; the snippets are buttons with full text.

## What is left to the builder

- Component structure and names, the order of migrations, and how the reader reads the existing hooks.
- Exact breakpoints, spacing, and the Tailwind classes. Match the existing look.
- Seeding the Tip and Watch out rows for the Cat Kicker Toy: the owner will supply the wording. Until then those boxes simply do not render.
- The Scrunchie project has no stages. The reader must still work for a project with no sections (the stage name is just omitted).
- Whether collapse state persists between steps (default: no).
- The thumbnail-strip trigger (scroll position) and how the fixed photo behaves between breakpoints.

## Owner decisions recorded

- Combine the progress bar style of option B with the text layout of option A.
- Previous and next steps shown as snippets, pinned.
- Why, Tip and Watch out are all collapsible, all expanded by default, with Show all and Collapse all.
- Why appears only on steps that have one.
- Mark complete does not move to the next step.
- Tablet and laptop use the split reader with a larger main step and no helper text.
- Include: pick up where you left off, text size control (16/18/22px), tap-to-enlarge photo, screen stays awake.
- Reader URL uses the project name slug: `/projects/cat-kicker-toy/instructions/15`.

## My calls (flag if you disagree)

- The step in the URL is the step number, not the database id.
- Signed-out readers can use the reader but cannot mark complete (existing behaviour).
- The overview, not the reader, holds the "Pick up where you left off" banner.
- Wake lock and text size are best-effort and fail silently.
- Schema changes are applied on a Supabase branch first (or a scratch project if branching is unavailable), checked, then applied to the live project. The old `pattern_instructions.why` column stays in place and unread until the owner says it can go, so the migration can be rolled back.
- The URL carries `step_number`, but "Step N of M", Next and Back use the step's position in the ordered list. If the live data has gaps or duplicate step numbers within a project, fix the data and add a unique constraint on (pattern, step number) before relying on the URLs.
- A signed-out reader who taps Mark complete goes to sign-in and returns to the same reader URL. The existing sign-in already returns to the page passed in `state.from`, so this needs no new work beyond passing the reader path.
- Resource pages return to the reader URL (`/projects/<slug>/instructions/<step_number>`). Resource link generation is updated to carry it, and the old `#step-<id>` overview links redirect into the reader, so nothing already shared breaks.
- The mode toggle (Beginner/Experienced) sits in the reader's pinned top bar next to Aa, not in a separate menu.
- A step with no title shows "Step N". In a project with stages, a step with no stage appears after the last stage's steps in order and shows no stage name.

## Revisions after first review (2026-12-01)

These replace anything above that says otherwise.

- **Text size control removed.** No Aa button, no text-size setting, no 16/22px sizes. Body text is fixed at 18px (20px in the split layout). The wake lock, tap-to-enlarge photo and pick-up-where-you-left-off ideas stay.
- **Beginner/Experienced toggle** now sits directly in the reader's pinned top bar, replacing the Aa entry point.
- **A completed step shows a check mark beside its title** in the reader.
- **Mark complete sits above the next-step snippet** (order: previous snippet, step card, Mark complete, next snippet).
- **Neighbour snippets read "Step N"** before the number, in both directions.
- **Overview page:** the stages list comes before "What you'll need". Encouragement messages show at 25%, 50%, 75% and 100% of steps complete (the old 90% message became the 100% one). They appear on the overview for signed-in readers; adding them to the reader is not part of this change.


## Revisions after the mockup review (2026-12-01, approved)

These replace anything above that says otherwise, including the split layout and the check beside the title.

- **Header, phones (under 768px):** one 44px bar with the back arrow (44 x 44 hit area), the project name, and one button reading "15 of 22" with a chevron (34px to look at, 44px to hit). The button opens a panel that drops over the content (it does not push it) with the progress bar and "64% complete", then the full-width Beginner / Experienced toggle. It closes with the same button, Escape, or a tap on the content. On the dark bar the selected toggle option is white with dark text.
- **Header, 768px and up:** always open, one 56px row: back arrow, project name, "15 of 22", progress bar with percent, toggle. The stage name and encouragement text are not shown in the reader.
- **Layout:** always one centred reading column, 760px at most. The photo is stacked on top of the step at every size (16:9 on phones). From 768px up the photo is capped at `max(120px, 100svh - 544px)` so at least four lines of text stay visible. There is no split layout.
- **Neighbour cards:** one 44px line: "Step N", a solid green check when done, and the title, which truncates on one row. A round 32px chestnut-outlined arrow sits on the outer edge (pressed: solid). No "Previous" / "Next" words; the aria-label carries the direction. The first step shows a disabled "First step".
- **Step card:** white, soft shadow, no border. It fills the height between the pinned parts, scrolls inside itself (keyboard focusable, fade at the bottom while there is more). The label "STEP 15" (12px uppercase) carries the solid green check when done, with a short saffron rule under it. Title 26px serif (32px from 768px), body 18px (20px from 768px).
- **Photo:** always shown, never inside a collapsible. The whole photo is the enlarge button (accessible name "Enlarge photo"); the small white icon in the corner is only a cue. A thumbnail strip, "Photo · Tap to enlarge", is pinned when the photo scrolls out of view.
- **Actions:** Mark complete is solid chestnut and never advances. Once complete it shows a static "Completed" status (`role="status"`, solid green check) and a text-only underlined Undo, which marks the step incomplete and lowers the progress.
- **Notes:** Why, Tip and Watch out share one colour and are told apart by the Lucide icons circle-help, lightbulb and triangle-alert. They are collapsible and open by default; "Show all" / "Collapse all" sits 8px above the first box. Experienced mode hides them.
- **Reference links live inside the note they explain.** There is no separate "Learn more" section in the reader. `step_resources.note_id` (nullable, added in migration `20261201010000_step_resources_note_id.sql`) says which note a link belongs to. A link with no `note_id` (every existing row) shows inside the step's first note. A step with links but no notes shows no links in the reader (they stay on the overview page). Links have 44px tap areas.
- **Accent:** saffron, decorative only. Soft saffron (`saffron-primary`, #f2b84b) fills the header progress bar. Stronger saffron (`saffron-strong`, #d9962b) draws the rule under the step label. The notes have no left bar. Chestnut stays the colour of actions; green only means done.

## Revisions after the second mockup review (2026-12-01, approved)

Built from the published mockup "Step Navigation Options" (final version).

- **Type scale:** major third from a 16px base, three sizes on any screen: 16px (interface text, notes, labels), 20px (step text; `text-reader`), 25px (step title; 31.25px from 768px; `text-step`, `text-step-lg`). Labels are 16px semibold; the group headings in the steps list are 16px semibold uppercase with `0.08em` letter-spacing.
- **Corners:** two sizes, `rounded-control` (8px: controls, list rows, neighbour cards, photo strip, photo, notes) and `rounded-card` (16px: step card, steps panel, popover, menu). Fully round for circles, pills and the progress bar.
- **Header, under 768px:** back arrow, project name, hamburger button (44px; becomes a close icon). The menu drops over the content, down to the bottom of the screen: progress ("68% complete"), the steps list (takes the remaining height), the full-width Beginner / Experienced toggle at the bottom. Escape closes it and returns focus to the button.
- **Header, 768px and up:** one 56px row sharing its left and right edges with the 760px reading column: back arrow, project name, progress bar and percentage, a "Steps" button, the toggle. The button opens a popover (380px wide, 80% of the viewport height, never taller than the space under the header) with a 10% scrim; Escape, the button or a click on the scrim closes it.
- **Steps list (`StepsList`):** owns its title ("Steps") and the position ("15 of 22"). Grouped by stage with "n of m done"; a green check on completed steps (with "(completed)" for screen readers); the current step is a tinted row with bold text and `aria-current="step"`, no tag; one row per title, truncated; rows are at least 48px. Choosing a row links to that step and closes the menu or popover; the current row is scrolled into view and focused when the list opens.
- **Step card:** fills the space between the neighbour cards and scrolls inside itself at every size, with a fade above the footer. "Mark complete" (or "Completed" and Undo) is pinned in the card footer. The label reads "Step N" (16px semibold, `chestnut-label`, 7.84:1 on white); the neighbour cards use the same label colour (7.37:1 on their background).
- **Photo:** 21:9 on phones, 16:9 (capped) from 768px. In Experienced mode the photo starts folded into the "Photo · Tap to enlarge" strip (the viewer still opens from the strip).
