-- Para bases de datos creadas antes de poder configurar cuántas líneas y bingos hay.
-- Ejecútalo una vez en el SQL Editor de Supabase. No borra ninguna columna.
alter table public.bingo_games
  add column if not exists max_lines integer not null default 1 check (max_lines >= 0),
  add column if not exists max_bingos integer not null default 1 check (max_bingos >= 1),
  add column if not exists lines_awarded integer not null default 0,
  add column if not exists bingos_awarded integer not null default 0;

-- Conserva los premios ya dados en la partida en curso
update public.bingo_games
  set lines_awarded = case when line_awarded then 1 else 0 end,
      bingos_awarded = case when status = 'finished' then 1 else 0 end
  where lines_awarded = 0 and bingos_awarded = 0;
