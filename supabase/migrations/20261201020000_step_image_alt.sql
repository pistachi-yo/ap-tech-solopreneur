-- Alt text for a step photo, written to include the callout labels printed on
-- the picture (for example "Wrong side up ... Press the seam flat"), so a screen
-- reader gets what a sighted reader sees. Nullable: the reader falls back to
-- the step title.
--
-- NOT YET APPLIED to the live project.

alter table public.pattern_instructions
  add column image_alt text;
