-- Encuesta del sitio: preguntas (una sola fila) y respuestas de los visitantes.
-- Igual que site_settings, solo las usa el servidor con la llave secreta.
create table if not exists public.survey (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.survey_responses (
  id bigint generated always as identity primary key,
  answers jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.survey enable row level security;
alter table public.survey_responses enable row level security;

revoke all on public.survey, public.survey_responses from anon, authenticated;
grant select, insert, update on public.survey to service_role;
grant select, insert on public.survey_responses to service_role;
