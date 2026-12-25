-- Permisos de administrador para eliminar registros del directorio y cuentas.
-- Ejecuta este archivo en Supabase → SQL Editor → Run.
-- Único administrador: anonimusrofri@gmail.com

-- Se necesita esta función para poder borrar cuentas desde el panel.
create or replace function public.eliminar_perfil(id_borrar uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.perfiles where id = id_borrar;
$$;

revoke all on function public.eliminar_perfil(uuid) from public;
grant execute on function public.eliminar_perfil(uuid) to authenticated;

-- ===== Tabla perfiles =====
alter table public.perfiles enable row level security;

drop policy if exists "perfiles_select_publico" on public.perfiles;
create policy "perfiles_select_publico"
on public.perfiles for select
to anon, authenticated
using (true);

drop policy if exists "perfiles_update_admin" on public.perfiles;
create policy "perfiles_update_admin"
on public.perfiles for update
to authenticated
using (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'))
with check (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'));

drop policy if exists "perfiles_delete_admin" on public.perfiles;
create policy "perfiles_delete_admin"
on public.perfiles for delete
to authenticated
using (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'));

-- ===== Tabla directorio =====
alter table public.directorio enable row level security;

drop policy if exists "directorio_select_publico" on public.directorio;
create policy "directorio_select_publico"
on public.directorio for select
to anon, authenticated
using (true);

drop policy if exists "directorio_insert_admin" on public.directorio;
create policy "directorio_insert_admin"
on public.directorio for insert
to authenticated
with check (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'));

drop policy if exists "directorio_update_admin" on public.directorio;
create policy "directorio_update_admin"
on public.directorio for update
to authenticated
using (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'))
with check (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'));

drop policy if exists "directorio_delete_admin" on public.directorio;
create policy "directorio_delete_admin"
on public.directorio for delete
to authenticated
using (lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com'));
