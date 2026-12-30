begin;
create table public.cyvora_studio_snapshots (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 saved_at timestamptz not null default now(),
 projects jsonb not null,
 constraint valid_gallery check (
  jsonb_typeof(projects)='array' and jsonb_array_length(projects)<=48
  and octet_length(projects::text)<=300000
 )
);
create index cyvora_snapshots_by_owner on public.cyvora_studio_snapshots(owner,saved_at desc);
alter table public.cyvora_studio_snapshots enable row level security;
revoke all on public.cyvora_studio_snapshots from public,anon,authenticated;
grant select,delete on public.cyvora_studio_snapshots to authenticated;
grant insert(projects) on public.cyvora_studio_snapshots to authenticated;
create policy own_studio on public.cyvora_studio_snapshots for all to authenticated
using ((select auth.uid())=owner and (select auth.jwt()->>'aal')='aal2')
with check ((select auth.uid())=owner and (select auth.jwt()->>'aal')='aal2');
create table public.cyvora_gpt_allowance (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 grant_id uuid not null,
 used_at timestamptz not null default now(),
 primary key(owner,grant_id)
);
alter table public.cyvora_gpt_allowance enable row level security;
revoke all on public.cyvora_gpt_allowance from public,anon,authenticated;
grant insert(owner,grant_id) on public.cyvora_gpt_allowance to authenticated;
create policy own_allowance on public.cyvora_gpt_allowance for insert to authenticated
with check ((select auth.uid())=owner and (select auth.jwt()->>'aal')='aal2');
commit;
