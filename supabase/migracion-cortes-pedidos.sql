-- ════════════════════════════════════════════════════════════
--  Migración: contador de «Quiero este corte».
--  Pega esto en Supabase → SQL Editor → Run (una sola vez).
--
--  Cada vez que alguien pulsa «Quiero este corte» en la galería, la web
--  apunta QUÉ trabajo era (solo el nombre de la foto y la hora: nada de la
--  persona). Con eso el panel enseña los cortes más pedidos y la galería
--  marca el que más se pide.
--
--  La tabla no se toca directamente (sin políticas): solo con estas dos
--  funciones, que validan lo que entra y lo que sale.
-- ════════════════════════════════════════════════════════════

create table if not exists cortes_pedidos (
  id      bigint generated always as identity primary key,
  trabajo text not null check (trabajo ~ '^[a-z0-9-]{1,40}$'),
  creado  timestamptz not null default now()
);
create index if not exists cortes_pedidos_creado on cortes_pedidos (creado);
alter table cortes_pedidos enable row level security;

-- Apunta un pedido. Si llega algo raro, o más de 60 en un minuto (alguien
-- pulsando sin parar o un robot), no apunta nada.
create or replace function registrar_corte_pedido(p_trabajo text)
returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_trabajo is null or p_trabajo !~ '^[a-z0-9-]{1,40}$' then
    return;
  end if;
  if (select count(*) from cortes_pedidos where creado > now() - interval '1 minute') >= 60 then
    return;
  end if;
  insert into cortes_pedidos (trabajo) values (p_trabajo);
end $$;

-- Los más pedidos de los últimos p_dias días (entre 1 y 366), los 10 primeros.
-- Solo cuenta veces por foto: no hay nada privado.
create or replace function cortes_mas_pedidos(p_dias int default 30)
returns table (trabajo text, veces bigint)
language sql stable security definer set search_path = public as $$
  select c.trabajo, count(*) as veces
  from cortes_pedidos c
  where c.creado > now() - make_interval(days => least(greatest(coalesce(p_dias, 30), 1), 366))
  group by c.trabajo
  order by veces desc, c.trabajo
  limit 10
$$;

revoke all on function registrar_corte_pedido(text) from public;
revoke all on function cortes_mas_pedidos(int) from public;
grant execute on function registrar_corte_pedido(text) to anon, authenticated;
grant execute on function cortes_mas_pedidos(int) to anon, authenticated;
