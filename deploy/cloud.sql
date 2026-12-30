-- Run once in the chosen Supabase project's SQL editor.
begin;
create table public.cyvora_progress_v7 (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 lessons smallint[] not null default '{}',
 saved_at timestamptz not null default now(),
 constraint valid_lessons check (cardinality(lessons)<=54 and lessons <@ array[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53]::smallint[])
);
alter table public.cyvora_progress_v7 enable row level security;
revoke all on public.cyvora_progress_v7 from anon, authenticated;
grant select,insert,update,delete on public.cyvora_progress_v7 to authenticated;
create policy own_learning on public.cyvora_progress_v7 for all to authenticated
using ((select auth.uid())=owner and (select auth.jwt()->>'aal')='aal2')
with check ((select auth.uid())=owner and (select auth.jwt()->>'aal')='aal2');
commit;
