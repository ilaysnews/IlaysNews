-- ILAYS NEWS editorial CMS
-- Public readers can only select published stories. Only UUIDs explicitly added
-- to admin_users by a trusted project owner can create, edit, publish or delete.

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
create policy "Admins can read their own approval" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text not null default '',
  body text not null default '',
  category text not null,
  image_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index articles_published_at_idx on public.articles (published_at desc) where status = 'published';
create index articles_category_idx on public.articles (category);
alter table public.articles enable row level security;
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
create policy "Public can read published articles" on public.articles
  for select to anon using (status = 'published');
create policy "Authenticated users can read published or own admin drafts" on public.articles
  for select to authenticated using (
    status = 'published' or exists (
      select 1 from public.admin_users a where a.user_id = (select auth.uid())
    )
  );
create policy "Approved admins can create articles" on public.articles
  for insert to authenticated with check (
    created_by = (select auth.uid()) and exists (
      select 1 from public.admin_users a where a.user_id = (select auth.uid())
    )
  );
create policy "Approved admins can update articles" on public.articles
  for update to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  ) with check (
    exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );
create policy "Approved admins can delete articles" on public.articles
  for delete to authenticated using (
    exists (select 1 from public.admin_users a where a.user_id = (select auth.uid()))
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images', 'article-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do nothing;
create policy "Public can view article images" on storage.objects
  for select to anon, authenticated using (bucket_id = 'article-images');
create policy "Approved admins can upload article images" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'article-images' and exists (
      select 1 from public.admin_users a where a.user_id = (select auth.uid())
    )
  );
create policy "Approved admins can update article images" on storage.objects
  for update to authenticated using (
    bucket_id = 'article-images' and exists (
      select 1 from public.admin_users a where a.user_id = (select auth.uid())
    )
  ) with check (
    bucket_id = 'article-images' and exists (
      select 1 from public.admin_users a where a.user_id = (select auth.uid())
    )
  );
create policy "Approved admins can delete article images" on storage.objects
  for delete to authenticated using (
    bucket_id = 'article-images' and exists (
      select 1 from public.admin_users a where a.user_id = (select auth.uid())
    )
  );
