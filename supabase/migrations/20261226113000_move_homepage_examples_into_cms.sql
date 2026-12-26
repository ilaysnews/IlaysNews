-- Add example-story metadata and permit system-seeded examples without an auth user.
alter table public.articles alter column created_by drop not null;
alter table public.articles add column if not exists is_demo boolean not null default false;
