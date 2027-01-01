create table public.cyvora_learning_workspaces (
  owner uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null,
  revision integer not null default 1 check (revision > 0),
  constraint learning_snapshot_shape check (
    jsonb_typeof(snapshot) = 'object' and
    snapshot ?& array['lessons','answers','guides'] and
    jsonb_typeof(snapshot->'lessons') = 'array' and
    jsonb_typeof(snapshot->'answers') = 'object' and
    jsonb_typeof(snapshot->'guides') = 'array' and
    jsonb_array_length(snapshot->'lessons') <= 54 and
    jsonb_array_length(snapshot->'guides') <= 49 and
    octet_length(snapshot::text) <= 100000
  )
);
alter table public.cyvora_learning_workspaces enable row level security;
revoke all on public.cyvora_learning_workspaces from anon, authenticated;
grant select, insert, update on public.cyvora_learning_workspaces to authenticated;
create policy learning_owner_read on public.cyvora_learning_workspaces for select to authenticated using ((select auth.uid()) = owner and (select auth.jwt()->>'aal') = 'aal2');
create policy learning_owner_insert on public.cyvora_learning_workspaces for insert to authenticated with check ((select auth.uid()) = owner and (select auth.jwt()->>'aal') = 'aal2');
create policy learning_owner_update on public.cyvora_learning_workspaces for update to authenticated using ((select auth.uid()) = owner and (select auth.jwt()->>'aal') = 'aal2') with check ((select auth.uid()) = owner and (select auth.jwt()->>'aal') = 'aal2');
