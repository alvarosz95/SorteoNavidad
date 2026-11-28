-- Ejecutar una sola vez en Supabase → SQL Editor → New query → Run

create table if not exists personas (
  id         text primary key,            -- "jose perez" (sin acentos, minúsculas)
  nombre     text not null,
  apellido   text not null,
  creado_en  timestamptz not null default now(),
  editado_en timestamptz not null default now()
);

create table if not exists deseos (
  persona_id  text not null references personas(id) on delete cascade,
  orden       smallint not null check (orden between 1 and 3),
  descripcion text not null,
  talla       text not null default '',
  link        text not null default '',
  primary key (persona_id, orden)
);

-- Seguridad: con RLS activo y sin políticas, nadie puede leer ni escribir
-- usando la clave pública (anon). Solo la API de Vercel, que usa la
-- service_role key, tiene acceso.
alter table personas enable row level security;
alter table deseos   enable row level security;

-- Guarda (o reemplaza) a una persona y sus 3 deseos en una sola transacción
create or replace function guardar_deseos(
  p_id text, p_nombre text, p_apellido text, p_deseos jsonb
) returns void
language plpgsql
as $$
begin
  insert into personas (id, nombre, apellido)
  values (p_id, p_nombre, p_apellido)
  on conflict (id) do update
    set nombre = excluded.nombre,
        apellido = excluded.apellido,
        editado_en = now();

  delete from deseos where persona_id = p_id;

  insert into deseos (persona_id, orden, descripcion, talla, link)
  select p_id, d.ord, d.val->>'descripcion', d.val->>'talla', d.val->>'link'
  from jsonb_array_elements(p_deseos) with ordinality as d(val, ord);
end;
$$;

revoke execute on function guardar_deseos(text, text, text, jsonb) from public, anon, authenticated;
grant  execute on function guardar_deseos(text, text, text, jsonb) to service_role;
