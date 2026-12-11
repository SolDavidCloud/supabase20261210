# 🩺 Bitácora de diálisis peritoneal en casa

*El registro simple que cuida a quien más quieres.*

## ¿Para qué sirve?
Anota en segundos cada recambio de diálisis: volúmenes infundidos y drenados, líquido, peso, presión, glucosa y síntomas. La app calcula la ultrafiltración (UF) sola y arma reportes semanales y mensuales para el nefrólogo. Los **cuidadores** capturan los datos (lectura y escritura) y el **doctor** tiene una cuenta de **solo lectura**, hecho cumplir con Row Level Security (RLS).

## ¿Por qué importa llevar el control?
En diálisis peritoneal los pequeños cambios cuentan: un líquido turbio, un drenado menor al esperado o un salto de peso pueden ser la primera señal de un problema. Verlo a tiempo permite avisar al médico y evitar complicaciones o ingresos al hospital.

## Un hábito simple, un gran efecto
Unos minutos al día dan al médico datos completos para cada consulta, y a la familia tranquilidad y confianza. Registrar poco, todos los días, mejora la calidad de vida.

> Registro de apoyo; no sustituye al médico. La app **no sugiere ni cambia prescripciones** (solución, concentración, volúmenes, peso seco, metas): el usuario las captura tal como las dicta el médico. Ante una señal de alarma solo recomienda contactar al médico o a la unidad de diálisis (o ir a urgencias).

## Cómo se desarrolló
Hackatón de 60 minutos, hecho como MVP junto con Claude Code (asistente de IA), a partir de un prompt con el contexto, reglas y criterios de terminado (`prompt.txt`).

1. **Plan primero.** Se revisó el prompt, se hicieron preguntas de alcance (una sola paciente, usuarios de ejemplo, reportes mínimos, pruebas mínimas, despliegue en Vercel) y se acordó un plan con tiempos antes de escribir código.
2. **Base de datos primero.** Una migración SQL (`supabase/migrations`) define las tablas, las restricciones (una fila por paciente, fecha y recambio; el recambio 1 sin drenado ni UF; orina e ingesta solo en el drenado final) y las políticas RLS. Se validó con `supabase db reset` en local.
3. **Lógica pura y probada.** El cálculo de UF (`app/utils/uf.ts`) y las reglas de alarma y valores raros (`app/utils/alarmas.ts`) son funciones sin dependencias, con pruebas Vitest. La RLS se prueba con pgTAP (`supabase test db`).
4. **Pantallas mobile-first** en Nuxt (modo SPA): login, reporte, vista por día, formulario con confirmación antes de guardar, y paciente. Gráficas en SVG propio, sin librerías de gráficas ni analíticas.
5. **Datos de ejemplo** (`supabase/seed.sql`) para que los reportes se vean como un caso real: cinco semanas con huecos y dos alarmas a propósito, claramente marcados como ejemplo.
6. **Iteración visual** con retroalimentación en vivo: letra más grande, color, logo (caduceo en SVG) y pantalla de inicio con la explicación de la app.
7. **Despliegue.** Mismo esquema aplicado a un proyecto Supabase en internet y verificado con la API: el cuidador escribe y el doctor recibe 403 al intentar escribir.

Decisiones de diseño: la app nunca sugiere ni cambia prescripciones; un campo vacío se queda vacío ("sin dato"); los valores raros piden confirmación en vez de bloquear; las alarmas solo recomiendan contactar al médico.

## Requisitos
Node 20+, [pnpm](https://pnpm.io), [Supabase CLI](https://supabase.com/docs/guides/local-development) y Docker (solo para correr Supabase en local).

## Desarrollo local
```bash
pnpm install
supabase start            # levanta Postgres, Auth y API locales
supabase db reset         # aplica supabase/migrations y supabase/seed.sql
supabase status           # muestra la URL y la anon/publishable key
cp .env.example .env      # pega SUPABASE_URL y SUPABASE_ANON_KEY
pnpm dev                  # http://localhost:3000
```
Usuarios de **ejemplo** del seed (contraseña `Ejemplo-12345`): `cuidador@ejemplo.test` y `doctor@ejemplo.test`. Todos los datos del seed son de ejemplo, no hay datos reales.

Pruebas: `pnpm test` (cálculo de UF y reglas de alarma) y `supabase test db` (RLS).

## Crear el proyecto en Supabase (en internet)
1. En <https://supabase.com/dashboard> crea un proyecto nuevo y guarda la contraseña de la base de datos.
2. Enlaza y aplica las migraciones:
   ```bash
   supabase login
   supabase link --project-ref <REF_DEL_PROYECTO>
   supabase db push
   ```
3. En **Project Settings > API** copia la *Project URL* y la *anon/publishable key* para `SUPABASE_URL` y `SUPABASE_ANON_KEY`.
4. En **Authentication > Sign In / Providers** desactiva el registro público (*Allow new users to sign up*): los usuarios los crea el dueño.

## Crear usuarios cuidador y doctor
1. En **Authentication > Users > Add user** crea cada usuario con correo y contraseña (marca *Auto confirm user*).
2. Asigna el rol en el **SQL Editor** (cambia los correos):
   ```sql
   insert into public.profiles (id, rol, nombre)
   select id, 'cuidador', 'Nombre' from auth.users where email = 'cuidador@tu-correo.com';
   insert into public.profiles (id, rol, nombre)
   select id, 'doctor', 'Dr. Nombre' from auth.users where email = 'doctor@tu-correo.com';
   ```
3. Crea la paciente (una sola en este MVP) y captura peso seco y meta desde la pantalla *Paciente*, o con SQL:
   ```sql
   insert into public.pacientes (nombre, medico_tratante) values ('Nombre de la paciente', 'Dr. Nombre');
   ```
Un usuario sin fila en `profiles` no puede leer ni escribir nada.

## Publicar el front end (Vercel)
1. Sube el repo a GitHub e impórtalo en Vercel (detecta Nuxt solo) o usa `vercel --prod`.
2. Define las variables de entorno `SUPABASE_URL` y `SUPABASE_ANON_KEY` **antes del build**.
3. La anon key es pública por diseño; la seguridad la dan las políticas RLS. Nunca pongas la `service_role` key en el front end ni en el repo.

## Privacidad
Los datos de salud viven solo en tu proyecto Supabase. No hay analíticas de terceros. Los secretos van en `.env` (ignorado por git); `.env.example` es la plantilla.

## Alcance del MVP
Una sola paciente. Gráficas de UF y peso (el resto de datos en tabla). Impresión/PDF con el diálogo de impresión del navegador. Los umbrales de alarma están en `app/utils/alarmas.ts` y son avisos de la app, no prescripciones.
