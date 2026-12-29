-- Configuración del sitio (una sola fila). Solo la lee y escribe el servidor
-- con la llave secreta: RLS está activo y no hay políticas públicas.
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

revoke all on public.site_settings from anon, authenticated;
grant select, insert, update on public.site_settings to service_role;
