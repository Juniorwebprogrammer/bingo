create table public.bingo_games (
  id text primary key,
  players_count integer not null default 4,
  drawn_numbers integer[] not null default '{}',
  status text not null default 'waiting'
    check (status in ('waiting', 'playing', 'paused', 'finished')),
  claim jsonb,
  max_lines integer not null default 1 check (max_lines >= 0),
  max_bingos integer not null default 1 check (max_bingos >= 1),
  lines_awarded integer not null default 0,
  bingos_awarded integer not null default 0,
  version integer not null default 0
);

insert into public.bingo_games (id) values ('main');

-- La clave pública solo puede leer; el servidor es el único que escribe
alter table public.bingo_games enable row level security;

create policy "lectura publica" on public.bingo_games
  for select to anon using (true);

grant select on public.bingo_games to anon;
grant select, update on public.bingo_games to service_role;

alter publication supabase_realtime add table public.bingo_games;