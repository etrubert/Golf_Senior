-- Stats golf : tables et droits d'accès.
-- À coller dans Supabase > SQL Editor, APRÈS avoir créé le compte de l'équipe
-- (Authentication > Users > Add user). Peut être relancé sans rien effacer.

-- 1. Les tables -------------------------------------------------------------

create table if not exists public.joueurs (
  id     text primary key,
  nom    text not null check (length(nom) between 1 and 30),
  ordre  int  not null default 0,
  actif  boolean not null default true
);

create table if not exists public.parties (
  id        text primary key,
  jour      date not null,
  parcours  text not null,
  pars      int[] not null check (cardinality(pars) = 18),
  joueurs   text[] not null,           -- identifiants des joueurs de la partie
  cree_le   timestamptz not null default now()
);

-- Une carte par joueur et par partie. "trous" contient, pour chaque numéro de trou :
-- s = score, p = putts, f = fairway (1 touché, 0 manqué), b = bunker (1 sauvé, 2 raté)
create table if not exists public.cartes (
  partie_id  text not null references public.parties (id) on delete cascade,
  joueur_id  text not null references public.joueurs (id) on delete cascade,
  trous      jsonb not null default '{}',
  maj_le     timestamptz not null default now(),
  primary key (partie_id, joueur_id)
);

-- Les comptes autorisés à lire et modifier les données de l'équipe
create table if not exists public.acces (
  compte uuid primary key references auth.users (id) on delete cascade
);

do $$
begin
  if not exists (select 1 from public.acces) then
    if (select count(*) from auth.users) <> 1 then
      raise exception 'Il faut exactement un compte dans Authentication > Users (celui de l''équipe) avant de lancer ce script.';
    end if;
    insert into public.acces select id from auth.users;
  end if;
end $$;

-- 2. Les droits : seul le compte de l'équipe voit et modifie les données -----

create or replace function public.est_equipe() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.acces where compte = (select auth.uid())) $$;

revoke all on function public.est_equipe() from public, anon;
grant execute on function public.est_equipe() to authenticated;

revoke all on public.joueurs, public.parties, public.cartes, public.acces from anon, authenticated;
grant select, insert, update, delete on public.joueurs, public.parties, public.cartes to authenticated;

alter table public.joueurs enable row level security;
alter table public.parties enable row level security;
alter table public.cartes  enable row level security;
alter table public.acces   enable row level security;

drop policy if exists "equipe" on public.joueurs;
drop policy if exists "equipe" on public.parties;
drop policy if exists "equipe" on public.cartes;
create policy "equipe" on public.joueurs for all to authenticated
  using ((select public.est_equipe())) with check ((select public.est_equipe()));
create policy "equipe" on public.parties for all to authenticated
  using ((select public.est_equipe())) with check ((select public.est_equipe()));
create policy "equipe" on public.cartes for all to authenticated
  using ((select public.est_equipe())) with check ((select public.est_equipe()));

-- 3. Temps réel : les autres téléphones voient les scores arriver -------------

do $$
declare t text;
begin
  foreach t in array array['joueurs', 'parties', 'cartes'] loop
    if not exists (select 1 from pg_publication_tables
                   where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- 4. Vue lisible, une ligne par trou joué, pratique pour exporter vers Excel ----

create or replace view public.trous_detail with (security_invoker = true) as
select p.jour,
       p.parcours,
       j.nom                as joueur,
       t.num::int           as trou,
       p.pars[t.num::int]   as par,
       (t.v ->> 's')::int   as score,
       (t.v ->> 'p')::int   as putts,
       case t.v ->> 'f' when '1' then 'touché' when '0' then 'manqué' end as fairway,
       case t.v ->> 'b' when '1' then 'sauvé' when '2' then 'raté' end    as bunker
from public.cartes c
join public.parties p on p.id = c.partie_id
join public.joueurs j on j.id = c.joueur_id
cross join lateral jsonb_each(c.trous) as t (num, v)
order by p.jour, p.id, j.ordre, trou;

revoke all on public.trous_detail from anon, authenticated;
grant select on public.trous_detail to authenticated;
