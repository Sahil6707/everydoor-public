-- Reference reconstruction from the original Gen 3 migration. Unapplied.
create table public.workflow_versions (
 id uuid primary key default gen_random_uuid(),
 owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
 created_at timestamptz not null default now(),
 model jsonb not null check (
  jsonb_typeof(model) = 'object' and model ?& array['schema','service','steps','title','start']
  and jsonb_typeof(model->'service')='string' and jsonb_typeof(model->'title')='string'
  and jsonb_typeof(model->'start')='string' and model->'schema' = '1'::jsonb and model->>'service' in ('grant','nsp','cbse','books')
  and jsonb_typeof(model->'steps')='array' and jsonb_array_length(model->'steps') between 1 and 16
  and octet_length(model::text) <= 50000
 )
);
create index workflow_versions_owner on public.workflow_versions(owner_id,created_at desc);
alter table public.workflow_versions enable row level security;
revoke all on public.workflow_versions from public, anon, authenticated;
grant select, delete on public.workflow_versions to authenticated;
grant insert(model) on public.workflow_versions to authenticated;
create policy read_own on public.workflow_versions for select to authenticated using (owner_id=(select auth.uid()));
create policy save_own on public.workflow_versions for insert to authenticated with check (owner_id=(select auth.uid()));
create policy remove_own on public.workflow_versions for delete to authenticated using (owner_id=(select auth.uid()));
