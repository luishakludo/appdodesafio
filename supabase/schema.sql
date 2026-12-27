-- PulseGoal: banco sem login e sem usuários.
-- Uma única linha (id = 'main') guarda todo o estado do app.
-- Execute este arquivo inteiro no SQL Editor do Supabase.

begin;

create table if not exists public.pulsegoal_shared_state (
  id text primary key default 'main' check (id = 'main'),
  state jsonb not null,
  updated_at timestamptz not null default now(),
  constraint pulsegoal_shared_state_shape check (
    jsonb_typeof(state) = 'object'
    and state ?& array['activeView', 'bonusClaimed', 'nextGoalId', 'goals', 'categories', 'tasks']
    and jsonb_typeof(state -> 'activeView') = 'string'
    and state ->> 'activeView' in ('inicio', 'tarefas', 'desafios', 'estatisticas', 'perfil', 'objetivos')
    and jsonb_typeof(state -> 'bonusClaimed') = 'boolean'
    and jsonb_typeof(state -> 'nextGoalId') = 'string'
    and jsonb_typeof(state -> 'goals') = 'array'
    and jsonb_typeof(state -> 'categories') = 'array'
    and jsonb_typeof(state -> 'tasks') = 'array'
  )
);

alter table public.pulsegoal_shared_state enable row level security;
revoke all on table public.pulsegoal_shared_state from public, anon, authenticated;
grant usage on schema public to anon;
grant select, insert, update on table public.pulsegoal_shared_state to anon;

drop policy if exists pulsegoal_shared_select on public.pulsegoal_shared_state;
create policy pulsegoal_shared_select
  on public.pulsegoal_shared_state for select to anon
  using (id = 'main');

drop policy if exists pulsegoal_shared_insert on public.pulsegoal_shared_state;
create policy pulsegoal_shared_insert
  on public.pulsegoal_shared_state for insert to anon
  with check (id = 'main');

drop policy if exists pulsegoal_shared_update on public.pulsegoal_shared_state;
create policy pulsegoal_shared_update
  on public.pulsegoal_shared_state for update to anon
  using (id = 'main')
  with check (id = 'main');

-- Bucket de mídia (imagens e áudios dos objetivos), acessado sem login.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pulsegoal-media',
  'pulsegoal-media',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/webm', 'audio/mp4']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

grant usage on schema storage to anon;
grant select, insert, update, delete on table storage.objects to anon;

-- Remove as políticas antigas (baseadas em usuário logado).
drop policy if exists pulsegoal_media_select_own on storage.objects;
drop policy if exists pulsegoal_media_insert_own on storage.objects;
drop policy if exists pulsegoal_media_update_own on storage.objects;
drop policy if exists pulsegoal_media_delete_own on storage.objects;

drop policy if exists pulsegoal_media_anon_select on storage.objects;
create policy pulsegoal_media_anon_select
  on storage.objects for select to anon
  using (bucket_id = 'pulsegoal-media');

drop policy if exists pulsegoal_media_anon_insert on storage.objects;
create policy pulsegoal_media_anon_insert
  on storage.objects for insert to anon
  with check (bucket_id = 'pulsegoal-media');

drop policy if exists pulsegoal_media_anon_update on storage.objects;
create policy pulsegoal_media_anon_update
  on storage.objects for update to anon
  using (bucket_id = 'pulsegoal-media')
  with check (bucket_id = 'pulsegoal-media');

drop policy if exists pulsegoal_media_anon_delete on storage.objects;
create policy pulsegoal_media_anon_delete
  on storage.objects for delete to anon
  using (bucket_id = 'pulsegoal-media');

commit;
