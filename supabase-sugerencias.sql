-- Tabla de sugerencias de la comunidad para Porcicultores RD.
-- Ejecuta este archivo en Supabase → SQL Editor → Run.
-- Administrador (lee y archiva): anonimusrofri@gmail.com
-- Correo que recibe los avisos: nexobrandsp@gmail.com

create table if not exists public.sugerencias (
  id uuid primary key default gen_random_uuid(),
  titulo text,
  descripcion text not null,
  correo text,
  estado text not null default 'pendiente',
  created_at timestamptz not null default now()
);

alter table public.sugerencias enable row level security;

-- Cualquier visitante puede enviar una sugerencia.
drop policy if exists "sugerencias_insert_publico" on public.sugerencias;
create policy "sugerencias_insert_publico"
on public.sugerencias for insert
to anon, authenticated
with check (true);

-- Solo los administradores pueden leer y cambiar las sugerencias.
drop policy if exists "sugerencias_select_admin" on public.sugerencias;
create policy "sugerencias_select_admin"
on public.sugerencias for select
to authenticated
using (
  lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com')
);

drop policy if exists "sugerencias_update_admin" on public.sugerencias;
create policy "sugerencias_update_admin"
on public.sugerencias for update
to authenticated
using (
  lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com')
)
with check (
  lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com')
);

drop policy if exists "sugerencias_delete_admin" on public.sugerencias;
create policy "sugerencias_delete_admin"
on public.sugerencias for delete
to authenticated
using (
  lower(auth.jwt() ->> 'email') in ('anonimusrofri@gmail.com')
);
