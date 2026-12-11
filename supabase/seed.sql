-- DATOS DE EJEMPLO. Ninguno es un dato real de paciente.
-- Usuarios de ejemplo (contrasena: Ejemplo-12345):
--   cuidador@ejemplo.test  (rol cuidador, lee y escribe)
--   doctor@ejemplo.test    (rol doctor, solo lectura)

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current,
  phone_change, phone_change_token, reauthentication_token
) values
  ('00000000-0000-0000-0000-000000000000', '11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated',
   'cuidador@ejemplo.test', extensions.crypt('Ejemplo-12345', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated',
   'doctor@ejemplo.test', extensions.crypt('Ejemplo-12345', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '', '', '', '', '');

insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text, 'email',
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true), now(), now(), now()
from auth.users u where u.email in ('cuidador@ejemplo.test', 'doctor@ejemplo.test');

insert into public.profiles (id, rol, nombre) values
  ('11111111-1111-1111-1111-111111111111', 'cuidador', 'Cuidador EJEMPLO'),
  ('22222222-2222-2222-2222-222222222222', 'doctor', 'Doctor EJEMPLO');

insert into public.pacientes (id, nombre, medico_tratante, peso_seco_kg, meta_uf_ml) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Paciente EJEMPLO', 'Dr. EJEMPLO', 60.0, 600);

-- Cinco semanas de ejemplo en dias lunes, miercoles y viernes, mas el dia de hoy en curso (valores inventados, solo para probar la app).
-- Incluye huecos a proposito (glucosa vacia, un recambio y un peso faltantes) y dos dias con alarma.
do $$
declare
  p uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  c uuid := '11111111-1111-1111-1111-111111111111';
  f date;
  i int := 0;
  n int;
  dren int;
  turbio boolean;
  pa_alta boolean;
  peso numeric;
begin
  for f in
    select ((now() at time zone 'America/Mexico_City')::date - g)::date from generate_series(0, 35) g
    where g = 0 or extract(dow from ((now() at time zone 'America/Mexico_City')::date - g)::date) in (1, 3, 5)
    order by 1
  loop
    i := i + 1;
    peso := 60.4 + ((i * 7) % 9) / 10.0 - i * 0.02;
    turbio := (i = 4);
    pa_alta := (i = 9);
    for n in 1..4 loop
      continue when f = (now() at time zone 'America/Mexico_City')::date and n > 3;  -- hoy: el dia va en curso
      continue when i = 6 and n = 3;  -- recambio olvidado ese dia
      dren := 2100 + ((i * 37 + n * 53) % 5) * 40;
      if turbio and n = 3 then dren := 2060; end if;
      insert into public.recambios (
        paciente_id, fecha, hora, numero, solucion, concentracion, vol_infundido_ml, permanencia_min,
        vol_drenado_ml, uf_ml, aspecto, peso_antes_kg, peso_despues_kg, pa_sistolica, pa_diastolica,
        glucosa, sintomas, incidencias, senal_alarma, nota_medido_estimado, created_by
      ) values (
        p, f, make_time(6 + (n - 1) * 4, 0, 0), n, 'Solucion EJEMPLO', 'Conc. EJEMPLO', 2000, 240,
        case when n > 1 then dren end,
        case when n > 1 then dren - 2000 end,
        case when n > 1 then (case when turbio and n = 3 then 'turbio' else 'claro' end)::public.aspecto_liquido end,
        case when n = 1 and i <> 11 then peso end,
        case when n = 4 and i <> 11 then round(peso - 0.3 - ((i + n) % 3) / 10.0, 1) end,
        case when pa_alta and n = 2 then 185 else 118 + ((i + n * 3) % 7) * 2 end,
        case when pa_alta and n = 2 then 112 else 74 + ((i + n) % 5) * 2 end,
        case when n in (1, 4) and i % 3 <> 0 then 95 + ((i * 11 + n * 7) % 40) end,
        case when turbio and n = 3 then array['dolor_abdominal'] else '{}'::text[] end,
        case when turbio and n = 3 then 'EJEMPLO: liquido turbio, se aviso a la unidad de dialisis' end,
        (turbio and n = 3) or (pa_alta and n = 2),
        'DATOS DE EJEMPLO',
        c
      );
    end loop;
    continue when f = (now() at time zone 'America/Mexico_City')::date;  -- hoy aun no hay drenado final
    continue when i = 13;  -- dia sin drenado final
    insert into public.recambios (
      paciente_id, fecha, hora, es_drenado_final, vol_drenado_ml, uf_ml, aspecto,
      orina_24h_ml, ingesta_ml, nota_medido_estimado, created_by
    ) values (
      p, f, '22:00', true, 2150 + (i % 4) * 40, 150 + (i % 4) * 40, 'claro',
      case when i <> 15 then 450 - (i % 5) * 30 end,
      case when i <> 17 then 1000 + (i % 4) * 100 end,
      'DATOS DE EJEMPLO', c
    );
  end loop;
end $$;
