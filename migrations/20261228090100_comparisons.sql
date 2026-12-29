create table public.comparisons (
 id uuid primary key default gen_random_uuid(),
 owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
 created_at timestamptz not null default now(),
 snapshot jsonb not null check ((
  jsonb_typeof(snapshot)='object' and snapshot ?& array['model','baseline','people','priority','date']
  and snapshot - array['model','baseline','people','priority','date']='{}'::jsonb
  and jsonb_typeof(snapshot->'people')='array'
  and jsonb_array_length(snapshot->'people') between 1 and 12
  and snapshot->>'priority' in ('minutes','km','rupees')
  and snapshot->'model'->'schema'='1'::jsonb and snapshot->'baseline'->'schema'='1'::jsonb
  and snapshot->'model'->>'service'=snapshot->'baseline'->>'service'
  and snapshot->'model'->>'service' in ('grant','nsp','cbse','books')
  and jsonb_array_length(snapshot->'model'->'steps') between 1 and 16
  and jsonb_array_length(snapshot->'baseline'->'steps') between 1 and 16
  and octet_length(snapshot::text)<=120000
  ) is true
 )
);
create index comparisons_owner on public.comparisons(owner_id,created_at desc);
alter table public.comparisons enable row level security;
revoke all on public.comparisons from public,anon,authenticated;
grant select,delete on public.comparisons to authenticated;
grant insert(snapshot) on public.comparisons to authenticated;
create policy view_comparisons on public.comparisons for select to authenticated using(owner_id=(select auth.uid()));
create policy save_comparisons on public.comparisons for insert to authenticated with check(owner_id=(select auth.uid()));
create policy delete_comparisons on public.comparisons for delete to authenticated using(owner_id=(select auth.uid()));
