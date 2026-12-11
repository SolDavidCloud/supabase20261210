-- Bitacora de dialisis peritoneal: esquema, restricciones y RLS.
-- Todos los campos clinicos son opcionales: un campo vacio se queda vacio.

create type public.rol_usuario as enum ('cuidador', 'doctor');
create type public.aspecto_liquido as enum ('claro', 'turbio', 'con_sangre');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  rol public.rol_usuario not null,
  nombre text
);

create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  medico_tratante text,
  peso_seco_kg numeric(5,2),
  meta_uf_ml integer,
  created_at timestamptz not null default now()
);

create table public.recambios (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes (id) on delete cascade,
  fecha date not null,
  hora time,
  numero smallint check (numero between 1 and 4),
  es_drenado_final boolean not null default false,
  solucion text,
  concentracion text,
  vol_infundido_ml integer check (vol_infundido_ml >= 0),
  permanencia_min integer check (permanencia_min >= 0),
  vol_drenado_ml integer check (vol_drenado_ml >= 0),
  uf_ml integer,
  aspecto public.aspecto_liquido,
  peso_antes_kg numeric(5,2),
  peso_despues_kg numeric(5,2),
  pa_sistolica integer,
  pa_diastolica integer,
  glucosa numeric(6,1),
  insulina_ui numeric(5,1),
  sintomas text[] not null default '{}',
  incidencias text,
  notas_doctor text,
  nota_medido_estimado text,
  senal_alarma boolean not null default false,
  orina_24h_ml integer check (orina_24h_ml >= 0),
  ingesta_ml integer check (ingesta_ml >= 0),
  created_by uuid default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  -- recambio 1..4 o drenado final, nunca ambos ni ninguno
  constraint recambio_o_final check ((es_drenado_final and numero is null) or (not es_drenado_final and numero is not null)),
  -- el recambio 1 es solo de infusion: sin drenado ni UF
  constraint recambio1_sin_drenado check (numero is distinct from 1 or (vol_drenado_ml is null and uf_ml is null)),
  -- orina e ingesta solo en el drenado final
  constraint orina_ingesta_solo_final check (es_drenado_final or (orina_24h_ml is null and ingesta_ml is null))
);

-- Una fila por paciente, fecha y recambio (el drenado final cuenta como 0).
create unique index recambios_unico on public.recambios (paciente_id, fecha, coalesce(numero, 0));
create index recambios_fecha on public.recambios (fecha);

-- Rol del usuario actual. security definer para no depender de las politicas de profiles.
create function public.mi_rol() returns public.rol_usuario
language sql stable security definer set search_path = ''
as $$ select rol from public.profiles where id = (select auth.uid()) $$;

revoke all on function public.mi_rol() from public, anon;
grant execute on function public.mi_rol() to authenticated;

alter table public.profiles enable row level security;
alter table public.pacientes enable row level security;
alter table public.recambios enable row level security;

create policy "perfil propio" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "leer pacientes" on public.pacientes
  for select to authenticated using ((select public.mi_rol()) in ('cuidador', 'doctor'));
create policy "cuidador escribe pacientes" on public.pacientes
  for all to authenticated
  using ((select public.mi_rol()) = 'cuidador')
  with check ((select public.mi_rol()) = 'cuidador');

create policy "leer recambios" on public.recambios
  for select to authenticated using ((select public.mi_rol()) in ('cuidador', 'doctor'));
create policy "cuidador escribe recambios" on public.recambios
  for all to authenticated
  using ((select public.mi_rol()) = 'cuidador')
  with check ((select public.mi_rol()) = 'cuidador');

-- Sin acceso para usuarios anonimos.
revoke all on public.profiles, public.pacientes, public.recambios from anon;
