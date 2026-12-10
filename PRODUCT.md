# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** absolute beginners learning to sew, and returners coming back to sewing after a long break who need refreshers. They sew at home on a machine, following instructions on a phone (primary), tablet or laptop that they glance at between seams, often from a distance and with their hands busy.
- **Secondary:** experienced sewists who want just the standard step-by-step instructions, without the beginner explanations.

## Product Purpose

Unpicked teaches sewing through super simple projects (for example a Cat Kicker Toy and a Scrunchie). Each project goes from setup to finished item in small, explained steps. Success means a learner finishes the project, understands what they did, and can start another simple project without hand-holding.

## Positioning

What sets Unpicked apart from free video tutorials and pattern PDFs:

- **Truly step-by-step.** Every step is broken down and paired with a photo. Landing copy: "When we say step-by-step, *we mean it.*"
- **Teaches the why.** Steps carry Why, Tip and Watch out notes, so learners understand each action rather than copying it.
- **Linked skill library.** Reusable resource pages on the machine, tools, fabric and techniques, linked from steps, checklist items and skills.
- **Tracks your place.** Progress, bookmarks, checklist ticks and "continue at step N", with no account. It is saved in the reader's browser, so it stays on that browser and does not follow them to another.
- **Experienced mode.** Experienced sewists can hide the beginner notes and read only the standard steps.

## Operating Context

- Projects have an overview: "What you'll need" checklist, skills, and stages with "n of m done". A Start or Continue button opens the step reader.
- The step reader shows one step per URL (`/projects/:slug/instructions/:step`) with the photo, the instruction, the Why, Tip and Watch out notes written out in the step, a progress bar, and previous/next snippets. Marking a step complete never moves the reader to another step.
- Readers can enlarge step photos.
- There are no accounts. Visitors can read everything, mark steps complete, bookmark and tick the checklist. It is saved in their browser. Nothing asks them to register.

## Capabilities and Constraints

- Stack: React, TypeScript, Vite, Tailwind v4, shadcn/ui, Lucide, Supabase (data), deployed on Vercel. Free tiers only.
- Content (patterns, steps, step notes, checklists, resources) is edited directly in Supabase. There are no authoring tools.
- Some projects are "coming soon" and never show steps.
- Terminology: "projects" (pattern records), "steps", "stages", "resources", "Why / Tip / Watch out" notes, Beginner / Experienced mode.
- Undecided: business model, pricing, and whether there will be paid content. This is a solo prototype.

## Brand Commitments

- Name: **Unpicked**. Logo at `public/landing/logo.svg`.
- Voice: friendly, plain, beginner language. Sentence case for headings and labels.

## Evidence on Hand

- Two test projects (Cat Kicker Toy with drafted beginner steps, Scrunchie), plus about 23 resource pages, in Supabase. Content draft: `docs/superpowers/specs/2026-11-27-cat-kicker-content-draft.md`.
- Photography: the landing hero, an animated line illustration of fabric being sewn (`src/components/landing/HeroIllustration.tsx`), Cat Kicker step illustrations, and Unsplash placeholder photos for other steps.
- There are no customers, testimonials, reviews, usage numbers, press or pricing. Do not invent any.

## Product Principles

1. **The instruction comes first.** Extras support the step and never compete with it.
2. **Never lose the learner's place.** Progress and position are always visible, and nothing moves the learner on without them choosing to.
3. **Explain, don't just direct.** Every step can teach why, and one level deeper is a link away.
4. **Respect both kinds of sewist.** Beginners get full support; experienced sewists can switch it off.
5. **Readable from across the table.** Design for a glance at a propped-up phone, with hands busy.

## Accessibility & Inclusion

WCAG AA everywhere, and AAA where practicable: contrast, 44px target sizes, visible focus, reduced motion, and text resize. In the reader, focus and the document title update on each step change so screen readers announce it.
