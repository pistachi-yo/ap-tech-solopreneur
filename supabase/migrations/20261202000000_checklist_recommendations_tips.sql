-- Checklist items can carry a specific recommendation shown under the item
-- (used only for the sewing machine needle size, fabric, thread and stuffing,
-- for example "Universal, size 90/14").
--
-- A tip is not stored twice: tip_note_id points at a "tip" note on one of the
-- project's steps (step_notes), so the checklist shows the same words as the
-- step. The resource pages linked from that note (step_resources.note_id) are
-- the links shown with the tip. Beginner readers only.
--
-- Applied to the live project on 2026-12-02.

alter table public.pattern_checklist_items
  add column recommendations text,
  add column tip_note_id bigint references public.step_notes (id) on delete set null;
