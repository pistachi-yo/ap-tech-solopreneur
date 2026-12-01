-- Checklist items can carry a specific recommendation shown under the item
-- (used only for the sewing machine needle size, fabric, thread and stuffing,
-- for example "Universal, size 90/14") and an optional longer tip. The tip is
-- shown to Beginner readers behind a "Tips" link; the resource page it links
-- to is the item's existing resource_id.
--
-- NOT YET APPLIED to the live project.

alter table public.pattern_checklist_items
  add column recommendations text,
  add column tips text;
