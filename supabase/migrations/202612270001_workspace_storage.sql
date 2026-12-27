create table public.incidents (
id uuid primary key default gen_random_uuid(), workspace_id text not null,
title text not null, summary text not null default '', severity text not null, status text not null,
origin text not null, simulation boolean not null default false,
advisory_ref text, advisory_url text, advisory_published_at timestamptz,
created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
unique(id,workspace_id));
create index incidents_workspace_updated on public.incidents(workspace_id,updated_at desc);
create table public.incident_entries (
id uuid primary key default gen_random_uuid(), incident_id uuid not null, workspace_id text not null,
kind text not null, body text not null, author text not null, created_at timestamptz not null default now(),
foreign key(incident_id,workspace_id) references public.incidents(id,workspace_id) on delete cascade);
create index incident_entries_workspace_incident on public.incident_entries(workspace_id,incident_id,created_at);
create table public.learning_progress (
workspace_id text not null, scenario_slug text not null, step_index integer not null default 0 check(step_index>=0),
score integer not null default 0 check(score>=0), completed boolean not null default false,
updated_at timestamptz not null default now(), primary key(workspace_id,scenario_slug));
create table public.workspace_preferences (
workspace_id text primary key, low_resource_mode boolean not null default false, updated_at timestamptz not null default now());
alter table public.incidents enable row level security;
alter table public.incident_entries enable row level security;
alter table public.learning_progress enable row level security;
alter table public.workspace_preferences enable row level security;
revoke all on public.incidents,public.incident_entries,public.learning_progress,public.workspace_preferences from anon,authenticated;
grant select,insert,update,delete on public.incidents,public.incident_entries,public.learning_progress,public.workspace_preferences to service_role;