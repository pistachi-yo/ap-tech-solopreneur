-- Reference links now live inside the Why / Tip / Watch out note they explain.
-- note_id is nullable: a link with no note (all existing rows) is shown inside
-- the step's first note by the reader. Set it to place a link in a specific note.
--
-- APPLIED to the live project on 2026-12-01.

alter table public.step_resources
  add column note_id bigint references public.step_notes (id) on delete set null;

create index step_resources_note_id_idx on public.step_resources (note_id);
