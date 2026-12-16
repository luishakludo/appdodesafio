begin;

create table if not exists public.pulsegoal_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null,
  constraint pulsegoal_state_shape check (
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

alter table public.pulsegoal_state enable row level security;
revoke all on table public.pulsegoal_state from public, anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update on table public.pulsegoal_state to authenticated;

drop policy if exists pulsegoal_state_select_own on public.pulsegoal_state;
create policy pulsegoal_state_select_own
  on public.pulsegoal_state for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists pulsegoal_state_insert_own on public.pulsegoal_state;
create policy pulsegoal_state_insert_own
  on public.pulsegoal_state for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists pulsegoal_state_update_own on public.pulsegoal_state;
create policy pulsegoal_state_update_own
  on public.pulsegoal_state for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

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

grant usage on schema storage to authenticated;
grant select, insert, update, delete on table storage.objects to authenticated;

drop policy if exists pulsegoal_media_select_own on storage.objects;
create policy pulsegoal_media_select_own
  on storage.objects for select to authenticated
  using (
    bucket_id = 'pulsegoal-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists pulsegoal_media_insert_own on storage.objects;
create policy pulsegoal_media_insert_own
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'pulsegoal-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists pulsegoal_media_update_own on storage.objects;
create policy pulsegoal_media_update_own
  on storage.objects for update to authenticated
  using (
    bucket_id = 'pulsegoal-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'pulsegoal-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists pulsegoal_media_delete_own on storage.objects;
create policy pulsegoal_media_delete_own
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'pulsegoal-media'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

commit;
