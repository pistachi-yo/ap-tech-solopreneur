-- Step reader: project slugs for URLs, and step_notes for Why / Tip / Watch out.
--
-- APPLIED to the live project on 2026-12-01 (as two migrations: step_reader and
-- step_notes_read_only, whose revoke line is at the bottom of this file). The unique constraint on (pattern_id, step_number) will make
-- the whole migration fail, changing nothing, if any step numbers are
-- duplicated; fix those rows first. pattern_instructions.why is left in place
-- and is no longer read by the app.
--
-- Checks after running:
--   select pattern_name, slug from public.patterns;
--   select count(*) from public.step_notes where kind = 'why';
--   select count(*) from public.pattern_instructions
--     where why is not null and trim(why) <> '';      -- same number as above

begin;

alter table public.patterns add column slug text;

update public.patterns
set slug = trim(both '-' from regexp_replace(lower(pattern_name), '[^a-z0-9]+', '-', 'g'));

alter table public.patterns alter column slug set not null;
alter table public.patterns add constraint patterns_slug_key unique (slug);
alter table public.patterns
  add constraint patterns_slug_format check (slug ~ '^[a-z0-9-]+$' and slug ~ '[a-z]');

alter table public.pattern_instructions
  add constraint pattern_instructions_pattern_step_key unique (pattern_id, step_number);

create table public.step_notes (
  id bigint generated always as identity primary key,
  instruction_id bigint not null
    references public.pattern_instructions (id) on delete cascade,
  kind text not null check (kind in ('why', 'tip', 'watch_out')),
  body text not null,
  position integer not null default 0
);

create index step_notes_instruction_id_idx on public.step_notes (instruction_id);

alter table public.step_notes enable row level security;

-- Read-only for everyone, like pattern_instructions. No write policies.
create policy "step_notes are readable by everyone"
  on public.step_notes for select
  to anon, authenticated
  using (true);

grant select on public.step_notes to anon, authenticated;
revoke insert, update, delete, truncate on public.step_notes from anon, authenticated;

insert into public.step_notes (instruction_id, kind, body, position)
select id, 'why', trim(why), 0
from public.pattern_instructions
where why is not null and trim(why) <> '';

commit;
