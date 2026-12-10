---
name: Unpicked
description: Sewing instructions that stay out of the way: warm chestnut and saffron on quiet paper, one clear action at a time.
colors:
  chestnut-primary: "#953623"
  chestnut-900: "#32120c"
  chestnut-tertiary: "#ffece8"
  brand-border: "#ca9a91"
  chestnut-label: "#654437"
  saffron-primary: "#f2b84b"
  saffron-strong: "#d9962b"
  paper: "#fffaf8"
  hairline: "#ecd9d4"
  segmented-track: "#f1e4df"
  numeral: "#a35f52"
  done: "#566a3a"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: "50px"
    letterSpacing: "-1.5px"
  splash:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "96px"
    fontWeight: 400
    lineHeight: "94px"
    letterSpacing: "-0.02em"
  step-title:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: "38px"
    letterSpacing: "-0.005em"
    fontFeature: "'lnum'"
  reader:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: "31px"
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: "28px"
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "24px"
  action:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    letterSpacing: "0.01em"
rounded:
  control: "8px"
  lg: "10px"
  xl: "12px"
  card: "16px"
  sheet: "16px"
spacing:
  gap: "12px"
  stack: "20px"
  gutter: "24px"
  row: "52px"
components:
  button-primary:
    backgroundColor: "{colors.chestnut-primary}"
    textColor: "#ffffff"
    typography: "{typography.action}"
    rounded: "{rounded.xl}"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.chestnut-900}"
  button-primary-pressed:
    backgroundColor: "#260d08"
  button-completed:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.done}"
    typography: "{typography.action}"
    rounded: "{rounded.xl}"
    height: "52px"
  button-splash:
    backgroundColor: "{colors.saffron-primary}"
    textColor: "{colors.chestnut-900}"
    typography: "{typography.action}"
    rounded: "{rounded.xl}"
    height: "52px"
  nav-half:
    textColor: "{colors.chestnut-900}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    height: "56px"
  segmented-option-selected:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.chestnut-900}"
    rounded: "{rounded.lg}"
    height: "44px"
  segmented-track:
    backgroundColor: "{colors.segmented-track}"
    rounded: "{rounded.xl}"
  step-row-current:
    backgroundColor: "{colors.chestnut-tertiary}"
    textColor: "{colors.chestnut-900}"
    height: "56px"
---

# Design System: Unpicked

## Overview

**Creative North Star: "Seampress"**

A seam is pressed so it lies flat and disappears, leaving only the work. Unpicked's interface does the same. The instruction is the work: the photo, the step, the one action that moves a learner on. Everything else (options, the steps list, notes, progress) is pressed flat against the page and held there by hairline rules, so it is there when needed and never competes with the step.

The mood is elegant and calm. Playfair Display gives headings and the large step numeral a quiet, finished feel; Plus Jakarta Sans carries every instruction at a size readable from across a table. Chestnut is the single voice for action. Saffron appears rarely and only to celebrate or fill. Paper, not white, is the ground, so long reading stays soft.

It rejects three looks: craft-store kitsch (gingham, spool clip art, scrapbook texture), dense app chrome (toolbars, badges and stacked cards competing with the instruction), and the generic SaaS look (identical rounded cards, gradient washes, soft grey shadows).

**Key Characteristics:**
- One solid chestnut action per screen; everything else is text, hairline or tint.
- Flat by default: paper surfaces separated by hairline rules, not shadows.
- Large, calm type; the description is always a single size.
- Native-app feel on a phone: 52–56px targets, bottom sheet, edge-to-edge reading.
- Brand colour carries meaning (action, done, now), never decoration.

## Colors

A warm, restrained palette: one chestnut, one pale blush, one saffron, a paper ground and a single green for done.

### Primary
- **Chestnut** (#953623): the one action colour. Mark complete, links, Overview and menu controls, the progress fill, the selected-segment border, and the Finished splash ground. 7.17:1 on paper (AAA); white on chestnut is 7.42:1. Chestnut on the segmented track is 5.97:1.
- **Chestnut Ink** (#32120c, `chestnut-900`): all primary text and the hover/pressed state of chestnut buttons. Chestnut Ink on paper is 16.5:1 and on Blush 15:1.

### Secondary
- **Saffron** (#f2b84b): celebration and fill only. The progress fill on dark, the Finished button, stitch flecks. Chestnut Ink on saffron is 9.56:1.
- **Saffron Strong** (#d9962b): small decorative rules only; never text or controls.

### Tertiary
- **Done Green** (#566a3a): completed state. The Completed toggle border and text, completed numerals and checks in the steps list.

### Neutral
- **Paper** (#fffaf8): the reader ground, sheets and the selected segment.
- **Blush** (#ffece8, `chestnut-tertiary`): photo frame, the current row in the steps list, and page tint on browsing pages.
- **Hairline** (#ecd9d4): dividers, the footer's top rule, the empty progress track.
- **Segmented Track** (#f1e4df): the trough behind segmented controls.
- **Label Brown** (#654437): the one muted text colour: counts, hints, eyebrow labels, percentages. 7.56:1 on blush and 8.33:1 on paper, so AAA on both.
- **Chestnut Deep** (#852d1c, `chestnut-deep`): chestnut text on blush, such as Start over in the Continue band (7.71:1).
- **Step Numeral** (#a35f52): the large step number only; decorative beside the title, so it is aria-hidden.
- **Clay Border** (#ca9a91, `brand-border`): outlines on inputs and cards on browsing pages.

### Named Rules
**The One Voice Rule.** Chestnut is the only action colour. A screen has at most one solid chestnut button.

**The Saffron Is a Party Rule.** Saffron means finished or filled. It never marks an action, a link or a warning.

## Typography

**Display Font:** Playfair Display (with Georgia, serif), weights 400 and 600.
**Body Font:** Plus Jakarta Sans (with system-ui, sans-serif), weights 400, 500 and 600.

**Character:** A bookish serif for what a learner reads first and remembers (titles, the step numeral, "You made it"), set light at weight 400, paired with a clear geometric sans for everything that is an instruction or a control.

### Hierarchy
- **Display** (400, 40px, 50px, -1.5px): page titles on browsing pages.
- **Hero** (400, 40px/46px; 56px/62px from 1024px, -0.015em): the Home page headline only. Token `text-hero` and `text-hero-lg`.
- **Splash** (400, 96px/94px, -0.02em): "You made it" on the Finished screen only, stacked on three lines. Token `text-splash`. The line under it is 20px/30px (the Reader size) on a phone and 24px/36px from 768px (`text-splash-copy`).
- **Heading** (400, 30px/38px; 34px/42px from 1024px, -0.005em): section headings on the Home page. Token `text-heading` and `text-heading-lg`; it matches the step title's size.
- **Statement** (400, 26px/36px; 30px/40px from 1024px): the Home page mission, smaller than the headings so they outrank it. Token `text-statement` and `text-statement-lg`.
- **Step title** (`text-title` 400, 30px/38px; `text-title-lg` 34px/42px from 768px, -0.005em, lining numerals): the current step's title, the number and title are one line of text, so a long title wraps back under the number and balances.
- **Section title** (`text-section`, Playfair 400, 22px/28px): also a project's name on its card; the title of a section on the overview ("What you’ll need", "Skills you’ll learn") of a sheet ("Reading options") and of the steps list ("All steps").
- **Reader** (400, 20px/31px; options 16/25 and 24/36): the whole step description, every paragraph one size.
- **Body** (400, 18px/28px, the base size): notes, list rows, neighbour titles. Keep lines under 65–75 characters.
- **Label** (600, 16px/24px, Label Brown): group labels above controls or rows (Select instructions type, Tools, Materials, a section in the steps list), counts and percentages ("3 of 8 ready"). One step below body, so a label never reads as content.
- **Helper** (400, 16px/24px, Label Brown): the line that explains a control or a list (what each level shows).
- **Action** (600, 18px, 0.01em): Mark complete and the Finished button.

### Named Rules
**The One Size Rule.** All description paragraphs share one size. Emphasis comes from the title and layout, never from varying body size.

**The Numeral Rule.** The step number is Playfair 400 in Step Numeral, aria-hidden, with "Step N:" present as hidden text in the heading.

## Layout

A single centred reading column, 720px at most, from the top: the bar, the photo (a 3:2 frame, never taller than 40% of the screen, the first part to shrink and never under 120px), the numeral and title (fixed), then the description and its notes (the only part that scrolls: a 64px bottom fade shows there is more below, touch screens get a thin scroll track with a thumb, and desktop keeps the visible scrollbar). Space steps down the column: 28px under the photo, 16px under the title, 20px between paragraphs, 32px before the notes. The footer is pinned: Mark complete on top, Previous and Next beneath it as two text halves split by a hairline. Gutters are 24px; stacks are 20px; list rows are 52px.

On short phones and tablets (under 640px tall and 1024px wide) the photo folds into a 56px "Tap to enlarge" row at the top. Experienced mode folds it on phones and tablets too. Desktop always shows the photo. From 1024px up the reading options and steps list move to a fixed 320px rail on the right, and the menu button disappears. Below that they live in a bottom sheet capped at the column width.

Empty slots stay empty: no Previous on the first step, no divider beside an empty half. Every control is at least 44px.

## Elevation & Depth

Flat by default. Depth comes from paper against blush, hairline rules and a single tint, not shadows. The bottom sheet is the only raised surface and is separated by a 40% chestnut backdrop instead of a shadow. The older browsing pages still use soft card shadows; new work should not.

### Named Rules
**The Press-Flat Rule.** Surfaces are flat at rest. A hairline or a tint separates them; a shadow is a last resort for something that truly floats.

## Shapes

Gently rounded and consistent: 8px for small controls and rows, 10px inside segmented controls, 12px for the large buttons and the photo frame, 16px for sheets and cards. Selection is a 2px chestnut border, never tint alone. The progress bar is a fully rounded 8px pill. The one decorative form is the running-stitch circle and needle on the Finished screen.

## Components

### Buttons
Four styles. A screen has at most one solid chestnut button.
- **Primary:** Chestnut fill, white 17px/600 text, 12px radius, 52px tall on the reader and overview (44px elsewhere). Hover Chestnut Ink; pressed `#260d08`. White on chestnut is 7.42:1.
- **Secondary:** 2px chestnut outline, Chestnut Ink text, no fill, same size and radius. Hover a Blush tint (white at 60% on the Blush band); pressed `#f6d9d2`. Not used on the overview or reader at present.
- **Ghost:** no border or fill, chestnut 18px/500, 44px tall, 8px radius. Hover Blush tint; pressed `#f6d9d2`. With a chevron it is a way back ("‹ Projects"). Without an icon it is a quiet action, such as Start over.
- **Text link:** chestnut 18px/400 underlined, 44px hit area. Hover Chestnut Ink with a 2px underline; pressed adds a Blush tint.
- **All states:** focus is a 3px Chestnut Ink outline (2px offset on filled buttons, 1px on ghost and link); disabled is 45% opacity.
- **Completed toggle:** the same button, same place and size, with a 2px Done Green outline, paper fill, a check and "Completed" at left and "Undo" at right; `aria-pressed` is true.
- **Splash (Finished):** Saffron fill with Chestnut Ink text; focus outline is white.

### Step navigation
- **Style:** two text halves, no boxes. First line "‹ Step 21" or "Next ›" in chestnut 600, second line the title in Chestnut Ink on one line with an ellipsis. 56px tall. A hairline divider sits between two real neighbours only. Hover is a Blush tint and pressed `#f6d9d2`, as on the ghost buttons; the tint runs edge to edge with the Mark complete button, with 12px of padding keeping the text off the edges.

### Segmented control
- **Style:** a rounded Segmented Track; the chosen option is a Paper segment with a 2px chestnut border (5.97:1 on the track) and weight 600, the others 500. The border and fill are one marker that slides between options. Used for Experience level and Text size (three "AA" options drawn at 16/20/24px).

### Steps list
- **Style:** rows of a Plus Jakarta Sans numeral (500, tabular, Chestnut Ink in every state), title and a trailing mark. Done rows have a green check; the current row is tinted Blush with hairline edges and the same size and weight of text as other rows, with `aria-current` on it. The list ends in a Finished row with a party-popper icon, not a number. A thin scrollbar and half-cut rows signal scrolling.

### Notes (Why, Tip, Watch out)
- **Style:** written out in the step, never behind a tap. Watch out is a Blush panel (12px radius, 16px padding, a 1px hairline border, no side bar) under the step title. Why and Tips sit under the instructions below one hairline rule, with 24px between the rule and the first group. Each group is a label row (Lucide icon at 18px, then Why, Tip or Tips, in 16px/600 Label Brown) over its notes, which are indented 26px to line up with the label text. Several tips are separated by 16px, with no bullets. Notes are one step below the instructions and follow the reader's Text size (16, 18 or 22px, line heights 25, 28 and 33). Reference links sit inside the note they belong to, with a 44px tap target. Experienced mode hides all notes. A step with no notes of a kind shows nothing for it.
- **Why not chips:** the notes are short and teach the reason for the step, so a beginner should not have to find and open them. Chips with a sheet or popover were replaced on 2026-12-10.

### Header
- **Where:** the site header is for the top-level pages (home and projects). Pages for doing one thing (a project overview, the step reader, a resource page) have only a back bar. On the projects page the logo is the way home, so there is no "‹ Home" bar.
- **Style:** on every page that uses the site header: Paper with a hairline under it, 68px tall, the logo centred and nothing else: no navigation, no menu button, no Sign in and no account control (the app has no accounts).

### Home page
- **Style:** on Paper, and about how Unpicked teaches, not about any one project. The hero: the headline "When we say step-by-step, we mean it." (Playfair 40/46, 56/62 from 1024px), an intro that names the subject ("Beginner sewing projects, explained one step at a time. …"), one "Start sewing" chestnut button (full width on phones), and the animated sewing illustration (the `HeroIllustration` component: two pieces of fabric from above, drawn as line art on white with chestnut stitches) in 4:3 with a hairline border and a 16px radius, in the last six of twelve columns from 1024px and under the text on phones. Next a Blush band with hairline edges: "Start with no experience." (Playfair 30/38, 34/42 from 1024px) with three hairline-topped rows, each one plain sentence in body text with no bold lead ("Every step is explained simply, for absolute beginners." / "Tap any term to learn more without losing your place." / "Start right away, with no sign ups required."), stacked under the heading, as one left-aligned block centred on the page (768px wide) from 1024px; the first row has no hairline or top padding so it sits directly under the heading. Then the mission as a bare statement with no heading, in Playfair 26/36 (30/40 from 1024px), smaller than the section headings so they outrank it, left-aligned in a 768px block centred on the page from 1024px, then a paragraph under it; it is the `#mission` anchor. Sections are 48px apart on phones. It ends on a Blush band with hairline edges: "Ready when you are." and a second "Start sewing" button, stacked and left-aligned, in the same 768px block centred on the page from 1024px. Both buttons go to the projects page and use the same words.

### Navigation (reader bar)
- **Style:** a 48px bar on Paper: "‹ Back" at left (it goes to the overview), the project name as the centred h1 (Playfair 22/28), an icon-only Lucide menu at right. Back and the menu are the shared ghost button, so they hover and press the same way. Under it an 8px pill progress bar (Hairline track, chestnut fill) and a Label Brown percentage.

### Projects page
- **Style:** the overview and reader's frame, on Paper: the site header (the logo goes home), the title "Find your next project here." in the step-title style (Playfair 30/38, 34/42 from 768px, no chestnut banner), then the Skill level control (a 48px native select, 1px Control Border, 8px radius, Paper fill, the 3px ink focus outline), which is shown only when the projects span two or more levels, and stacks its label above it under 360px. The tab title is "Projects · Unpicked", and a visually hidden status says what is loading and how many projects are shown ("2 projects", "1 project for Intermediate"). Projects sit in a list, as a grid of 1, 2 and 3 columns with 24px gaps. A card is flat: Paper, a 1px hairline edge, 16px radius, no shadow and no lift. The photo fills the reader's 3:2 frame on Blush with the whole picture shown and a hairline under it; it has empty alt text, since the name is the heading beside it. The body has 20px padding and 12px gaps: the name (Playfair 22/28), a 16px Label Brown byline (the skill level at weight 500, then "5 stages, 29 steps total", or "8 steps" without stages), the description clamped to four lines, then "Start project" with the bookmark button. Each is named for its project to a screen reader ("Start project: Scrunchie", "Bookmark Scrunchie", the latter keeping one name with `aria-pressed` for the state). Hovering or focusing a card starts loading that project's steps. The whole card is the link: hover is a Blush fill, pressed `#f6d9d2`, keyboard focus a 3px Chestnut Ink outline with a 2px offset. Counts are read from the steps, so a project with none shows its level only.
- **Coming soon:** the card is not a link and its text stays at full strength, so "Instructions aren’t available yet." keeps its contrast. The photo is greyscale and a quiet band sits under it: Label Brown 16px/500 text with a 16px clock on Paper, a hairline under it, no colour fill. The byline shows the level only, and the footer says "Instructions aren’t available yet." beside the bookmark. The same band marks an unavailable project's own page.
- **States:** loading is three Blush blocks, an error has "Try again", and an empty or filtered-empty list says so in one line.

### Project overview
- **Style:** on Paper, in the reader's 720px column. A "‹ Projects" bar, then the photo in the reader's frame (3:2, never taller than 40% of the screen, the whole picture shown on Blush), the project name with its short description under it (18px body, Chestnut Ink, no heading of its own, nothing shown when a project has none), and the reader's progress bar with its percentage and no "steps done" count. A byline sits under the name in 16px Label Brown: "5 stages, 29 steps total", or just "8 steps" for a project without stages. Under that, the "Select instructions type" control with one line saying what each level shows ("Steps with tips and the why." / "Steps only, without the notes."), always two lines tall so nothing below moves when the setting changes. Spacing follows grouping: 12px between the name and its description, 4px between the name and its byline, 20px between the photo and those, 32px between the hero, the control-and-band group and the sections, and 24px between the control and the band. The way in comes next, a blush band with hairline edges (like the current row in the steps list): step numeral and title on one baseline in the 25px step size, so the project name stays the larger heading, then one chestnut button, "Continue" or "Start project", and a ghost "Start over" button that clears all progress at once, with no confirmation. A 16px Label Brown note sits under the band, on the page, not in it: "Your progress is saved in this browser." with no link. When every step is done the band turns green (#eef2e4 ground, 2px Done Green top and bottom edges) and reads "Congratulations, you finished this project." centred above the ghost Start over button. "What you'll need" and "Skills you'll learn" are hairline sections with a Playfair title and, at the right beside the chevron, a status count. Both start open every time the page is visited; opening or closing one is not remembered. Tools and Materials are stacked, each with its rows in two columns from 768px so neither leaves an empty block; checklist rows have no rules between them and may show a 16px recommendation under the name (only for the needle, fabric, thread and stuffing); ticked items turn done-green; skill pills are 36px tall. Button text is as short as it can be and never repeats the heading.

### Finished splash (signature)
A full chestnut screen with no header and no illustration, left-aligned: "You made it" stacked large on three lines, a saffron running stitch under it, "Congratulations, you’ve completed the project. Time to enjoy what you made." and one saffron "Back to project overview" button that links to the project's own overview. On a phone and tablet the block sits at the bottom of the screen (the button full width on a phone, 340px from 768px); from 1024px it is centred in the screen with the button under the text. The text is the same for every project. Nothing moves.

## Motion

Quiet and quick. Motion shows what changed and where the reader is; it never decorates. The reader is doing a task, so it stays out of the way.

- **Timing.** Feedback 100–150 ms, a state change 150–300 ms, a page change under 300 ms. Things leave faster than they arrive. Arrivals ease out on `cubic-bezier(0.16, 1, 0.3, 1)`; there is no bounce or elastic.
- **Between pages.** A cross-fade (old 120 ms, new 180 ms) through the browser's view transition, switched on by `viewTransition` on every in-app link and navigation. Browsers without view transitions change page at once.
- **Between steps.** The step slides 16px in the direction of travel while it fades (old 120 ms, new 220 ms): forward comes in from the right, back from the left. The reader bar and the footer stay put. Jumping from the steps list only fades.
- **Mark complete and Undo.** The new button starts out looking like the one it replaces and settles into its own look in about 200 ms, and the check draws itself. Arriving at a step that is already complete shows none of it.
- **Progress bar.** The width eases over 300 ms.
- **Segmented controls.** The chosen marker (the Paper segment with its chestnut border) slides to the new option in 200 ms, so a change reads as one selection moving. On the Beginner / Experienced control the line under it fades in over 180 ms. Neither runs on page load.
- **Mode change.** What the Beginner / Experienced setting brings onto the page (the skills section, the step notes, the photo or its "Tap to enlarge" row) fades in over 200 ms, opacity only. What the setting removes goes at once, and nothing slides or changes height. It runs only in the moment after the reader changes the setting, never on page load or a step change.
- **Accordions.** The native disclosure glides open (240 ms) and shut (180 ms), and its chevron turns in 200 ms. Browsers without support open and close at once.
- **Home page hero.** The sewing illustration plays once, the first time it is mostly on screen (on a desktop that is as the page loads, on a phone when the reader scrolls to it): stitches appear one by one while a needle travels down the seam, then the thread tail fades in. It takes about 3.2 seconds and never loops. With reduced motion it is the finished seam: stitches and thread tail, no needle.
- **Home page feature illustrations.** The three feature illustrations share one 140 × 100 canvas and play once, the first time their row scrolls into view: strokes, opacity and a short rise, and on the sewing machine the needle bobs while the fabric feeds under it. With reduced motion they are the finished drawing.
- **Reduced motion.** Nothing moves sideways or in height. Pages and steps fade in about 100 ms, accordions and the chevron switch at once, the segmented marker jumps to the new option, and the colour and stroke changes on Mark complete and Undo stay, because they carry the state.

### Named Rules
**The Quiet Motion Rule.** Move only opacity, colour, a short translate and strokes. No animation runs unprompted: each one answers something the reader did. The one exception is the Home page illustrations (the hero and the feature rows, each started the first time it is mostly on screen): each plays once, stays under five seconds, and is a finished drawing under reduced motion. Nothing in the reader is exempt.

## Do's and Don'ts

### Do:
- **Do** keep one solid chestnut action per screen and let everything else be text, hairline or tint.
- **Do** separate surfaces with hairlines (#ecd9d4) and paper/blush tint instead of shadows.
- **Do** write headings and labels in sentence case, in plain beginner language.
- **Do** use Lucide icons (custom icons only where Lucide has none), 18–24px, with a visible text label where meaning matters.
- **Do** keep every target at least 44px and every text pair at AA, aiming for AAA on instructions.
- **Do** make the selected state a 2px chestnut border, not tint alone.

### Don't:
- **Don't** use craft-store kitsch: gingham, thread-spool clip art, scrapbook textures.
- **Don't** build dense app chrome: toolbars, badges or stacked cards competing with the instruction.
- **Don't** fall into the generic SaaS look: identical rounded cards, gradient washes, soft grey shadows.
- **Don't** use saffron for actions, links or warnings.
- **Don't** vary the description's text size within a step, or pair a step number with a differently weighted title.
- **Don't** let Next complete a step, or let any control move the learner on without their choosing.
- **Don't** add motion that runs on its own, bounces, or moves anything but opacity, colour, a short translate, strokes and the accordion's height. The Home page illustrations are the only exception (see the Quiet Motion Rule).
