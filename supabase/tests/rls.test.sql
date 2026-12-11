-- Pruebas de RLS (pgTAP). Ejecutar con: supabase test db
-- Requiere los usuarios de ejemplo de seed.sql.
begin;
select plan(5);

set local role authenticated;

-- Cuidador: lee y escribe
select set_config('request.jwt.claims', '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}', true);
select ok((select count(*) from public.recambios) > 0, 'cuidador lee recambios');
select lives_ok(
  $$insert into public.recambios (paciente_id, fecha, numero, es_drenado_final)
    values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2000-01-01', 1, false)$$,
  'cuidador inserta recambios');

-- Doctor: solo lectura
select set_config('request.jwt.claims', '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}', true);
select ok((select count(*) from public.recambios) > 0, 'doctor lee recambios');
select throws_ok(
  $$insert into public.recambios (paciente_id, fecha, numero, es_drenado_final)
    values ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '2000-01-02', 1, false)$$,
  '42501', null, 'doctor no puede insertar');

-- Sin sesion (anon): nada
set local role anon;
select throws_ok('select count(*) from public.recambios', '42501', null, 'anon no puede leer');

select * from finish();
rollback;
