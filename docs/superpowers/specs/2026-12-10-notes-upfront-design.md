# Notes upfront in the step reader

Date: 2026-12-10. Status: built on `feat/notes-upfront`.

## Change
Watch out, Why and Tips were behind chips that opened a sheet (under 1024px) or a popover (1024px and up). They are now written out in the step. Mockups were shown first; this records what was chosen and what was not.

## Decision
- Watch out: a Blush panel under the step title.
- Why and Tips: under the instructions, below one hairline rule, each as a label row over its notes.
- Notes are one step below the instructions (18/28 at the medium Text size).
- Experienced mode still hides them.

## Telling the reader there is more below
Four options were mocked up on Cat Kicker Toy step 9, the longest step.

| Option | Idea | Result |
|---|---|---|
| A | Stronger fade: 64px, cuts off the next note | Chosen |
| B | Fade plus a "Why and Tips" label that scrolls on tap | Not chosen |
| C | Thin scroll track with a thumb | Chosen, touch screens only |
| D | Pinned strip above the footer | Not chosen (takes 44px from short screens) |

A and C are built together. The fade only changes opacity and is gone at the end of the step. The track is decorative (`aria-hidden`) and stays at the end so the reader still sees where they are. Desktop keeps the native visible scrollbar.

## Not verified here
The package registry was blocked in the build session, so `npm test`, `tsc`, `eslint` and `npm run build` were not run. Run them before merging.
