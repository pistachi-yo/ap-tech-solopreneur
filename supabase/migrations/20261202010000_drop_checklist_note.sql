-- The free-text note under each checklist item is retired. Reasons and
-- warnings now belong in recommendations or in the step notes.
-- Applied to the live project on 2026-12-02.
alter table public.pattern_checklist_items drop column note;
