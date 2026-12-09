-- ════════════════════════════════════════════════════════════
--  Migración: RESERVAR CON UN AÑO VISTA (09/12/2026)
--  Pega TODO esto en Supabase → SQL Editor → Run. Se puede repetir.
--
--  Adrián quiere que los clientes cojan cita cuando quieran: los días vista
--  pasan de 60 a 365. Es lo mismo que `diasMax` en src/data/features.ts (si se
--  cambia uno, cambiar el otro). Lo demás queda igual: primer día reservable
--  el 1/1/2027, 60 min de antelación y 2 citas pendientes por móvil.
-- ════════════════════════════════════════════════════════════

create or replace function reserva_ajustes()
returns table (
  desde          timestamptz, -- primer momento reservable
  antelacion_min int,         -- minutos mínimos desde ahora
  dias_max       int,         -- días vista (contados desde `desde` si aún no ha llegado)
  max_pendientes int          -- citas futuras pendientes por móvil
)
language sql stable as $$
  select
    timestamptz '2027-01-01 00:00 Europe/Madrid',
    60,
    365,
    2
$$;

-- Comprobación: debe salir 365.
select dias_max from reserva_ajustes();
