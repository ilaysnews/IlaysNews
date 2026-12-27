-- Editorial destinations for ILAYS News.
-- Additive only: existing articles keep their content and publication state.
alter table public.articles
  add column if not exists editorial_type text not null default 'news'
  check (editorial_type in ('breaking','live','investigation','analysis','opinion','news'));

update public.articles
set editorial_type = 'opinion'
where lower(coalesce(category, '')) in ('aragti', 'opinion')
  and editorial_type = 'news';

create index if not exists articles_editorial_type_published_idx
  on public.articles (editorial_type, published_at desc)
  where status = 'published';
