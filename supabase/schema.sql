-- Stats golf : tables, droits d'accès et classements.
-- À coller en entier dans Supabase > SQL Editor, puis Run. Peut être relancé sans rien effacer.
-- Ensuite, relier les comptes aux joueurs avec supabase/ajouter-joueurs.sql.

-- Les fonctions internes vivent dans le schéma "prive", invisible depuis l'app.
create schema if not exists prive;

-- 1. Les joueurs ------------------------------------------------------------

create table if not exists public.joueurs (
  id     text primary key default gen_random_uuid()::text,
  nom    text not null check (length(nom) between 1 and 30),
  ordre  int  not null default 0,
  actif  boolean not null default true,       -- false : retiré de l'équipe, ses scores sont gardés
  role   text not null default 'joueur' check (role in ('joueur', 'directeur')),
  compte uuid unique references auth.users (id) on delete set null
);

-- Qui est connecté ? Vide si le compte n'est relié à aucun joueur actif.
create or replace function prive.mon_joueur() returns text
language sql stable security definer set search_path = ''
as $$ select id from public.joueurs where compte = (select auth.uid()) and actif $$;

create or replace function prive.est_directeur() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.joueurs
                     where compte = (select auth.uid()) and actif and role = 'directeur') $$;

-- 2. Le parcours : les vraies données de la carte de Fontainebleau -----------

create or replace function prive.en_metres(yards int[]) returns int[]
language sql immutable set search_path = ''
as $$ select array_agg(round(y * 0.9144)::int order by n) from unnest(yards) with ordinality as t (y, n) $$;

create table if not exists public.parcours (
  nom   text primary key,
  pars  int[] not null check (cardinality(pars) = 18 and 3 <= all (pars) and 6 >= all (pars))
);

create table if not exists public.departs (
  parcours  text not null references public.parcours (nom) on update cascade on delete cascade,
  nom       text not null,
  couleur   text not null,
  ordre     int  not null default 0,
  yards     int[] not null check (cardinality(yards) = 18),
  metres    int[] generated always as (prive.en_metres(yards)) stored,
  primary key (parcours, nom)
);

insert into public.parcours (nom, pars) values
  ('Golf de Fontainebleau', '{4,3,5,4,4,4,3,5,4,3,5,5,4,3,4,4,4,4}')
on conflict do nothing;

insert into public.departs (parcours, nom, couleur, ordre, yards) values
  ('Golf de Fontainebleau', 'Noir',  '#111',    1, '{336,177,527,437,373,437,184,568,331,205,577,455,409,159,453,378,285,437}'),
  ('Golf de Fontainebleau', 'Blanc', '#fff',    2, '{336,177,527,411,359,429,184,568,331,191,554,455,384,159,431,378,285,420}'),
  ('Golf de Fontainebleau', 'Jaune', '#f4c400', 3, '{323,173,514,399,334,411,172,548,313,165,528,425,366,150,381,367,253,376}'),
  ('Golf de Fontainebleau', 'Bleu',  '#2468d8', 4, '{297,157,474,362,294,369,138,530,296,150,490,400,341,143,334,331,226,349}'),
  ('Golf de Fontainebleau', 'Rouge', '#d8322a', 5, '{288,148,429,339,278,358,127,490,254,140,449,381,289,133,324,322,208,317}')
on conflict do nothing;

-- 3. Les parties ------------------------------------------------------------

create table if not exists public.parties (
  id        text primary key default gen_random_uuid()::text,
  jour      date not null default (now() at time zone 'Europe/Paris')::date,
  parcours  text not null default 'Golf de Fontainebleau',
  pars      int[] not null check (cardinality(pars) = 18 and 3 <= all (pars) and 6 >= all (pars)),
  nb_trous  int  not null default 18 check (nb_trous in (9, 18)),
  joueurs   text[] not null check (cardinality(joueurs) >= 2),  -- identifiants des joueurs de la partie
  cree_par  text default prive.mon_joueur() references public.joueurs (id) on delete set null,
  cree_le   timestamptz not null default now()
);
create index if not exists parties_jour on public.parties (jour);

-- Avant d'enregistrer une partie : les pars d'un parcours connu sont toujours ceux de sa carte,
-- et chaque joueur doit exister et n'y être qu'une fois.
create or replace function prive.verifier_partie() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.pars := coalesce((select p.pars from public.parcours p where p.nom = new.parcours), new.pars);
  if (select count(*) from public.joueurs j where j.id = any (new.joueurs)) <> cardinality(new.joueurs) then
    raise exception 'Un joueur de la partie est inconnu ou présent deux fois.' using errcode = 'check_violation';
  end if;
  return new;
end $$;

drop trigger if exists verifier_partie on public.parties;
create trigger verifier_partie before insert or update on public.parties
  for each row execute function prive.verifier_partie();

-- 4. Les cartes : tout ce que le joueur saisit ---------------------------------

-- Une carte par joueur et par partie. "trous" contient, pour chaque numéro de trou :
--   s = score (coups), p = putts, f = fairway (1 touché, 0 manqué),
--   b = bunker de green (0 non, 1 sauvé, 2 raté),
--   g = green en régulation (true/false), seulement si le joueur n'a pas rempli ses putts
-- Exemple : {"1": {"s": 5, "p": 2, "f": 1, "b": 0}, "2": {"s": 3, "g": true}}
create or replace function prive.trous_valides(trous jsonb) returns boolean
language sql immutable set search_path = ''
as $$
  select jsonb_typeof(trous) = 'object' and not exists (
    select 1
    from jsonb_each(case when jsonb_typeof(trous) = 'object' then trous else '{}' end) as t (num, v)
    where case
      when num !~ '^([1-9]|1[0-8])$' or jsonb_typeof(v) <> 'object' then true
      when coalesce(v ->> 's', '1') !~ '^([1-9]|[12][0-9]|30)$'
        or coalesce(v ->> 'p', '0') !~ '^[12]?[0-9]$'
        or coalesce(v ->> 'f', '0') !~ '^[01]$'
        or coalesce(v ->> 'b', '0') !~ '^[012]$'
        or coalesce(v ->> 'g', 'true') !~ '^(true|false)$' then true
      -- toujours moins de putts que de coups, et pas de putts sans score
      else v ->> 'p' is not null and (v ->> 'p')::int >= coalesce((v ->> 's')::int, 0)
    end)
$$;

create table if not exists public.cartes (
  partie_id  text not null references public.parties (id) on delete cascade,
  joueur_id  text not null references public.joueurs (id) on delete restrict,
  trous      jsonb not null default '{}' constraint trous_valides check (prive.trous_valides(trous)),
  finie_le   timestamptz,                     -- rempli quand le joueur touche « Finir la partie »
  maj_le     timestamptz not null default now(),
  primary key (partie_id, joueur_id)
);
create index if not exists cartes_joueur on public.cartes (joueur_id);

-- 5. Les droits --------------------------------------------------------------
--    Sans compte relié à un joueur : rien.
--    Joueur : lit toute l'équipe, crée ses parties, ne remplit que sa carte.
--    Directeur : lit et corrige tout.

revoke all on schema prive from public, anon;
revoke all on all functions in schema prive from public, anon, authenticated;
grant usage on schema prive to authenticated;
grant execute on function prive.mon_joueur(), prive.est_directeur(),
  prive.en_metres(int[]), prive.trous_valides(jsonb) to authenticated;

revoke all on public.joueurs, public.parcours, public.departs, public.parties, public.cartes
  from anon, authenticated;
grant select, insert, update, delete
  on public.joueurs, public.parcours, public.departs, public.parties, public.cartes to authenticated;

alter table public.joueurs  enable row level security;
alter table public.parcours enable row level security;
alter table public.departs  enable row level security;
alter table public.parties  enable row level security;
alter table public.cartes   enable row level security;

do $$
declare t text;
begin
  foreach t in array array['joueurs', 'parcours', 'departs', 'parties', 'cartes'] loop
    execute format('drop policy if exists "equipe lit" on public.%I', t);
    execute format('create policy "equipe lit" on public.%I for select to authenticated
                    using ((select prive.mon_joueur()) is not null)', t);
    execute format('drop policy if exists "directeur" on public.%I', t);
    execute format('create policy "directeur" on public.%I for all to authenticated
                    using ((select prive.est_directeur())) with check ((select prive.est_directeur()))', t);
  end loop;
end $$;

-- Un joueur crée une partie où il joue. Il peut encore la changer ou la supprimer
-- tant qu'aucun autre joueur n'a commencé sa carte.
drop policy if exists "joueur cree" on public.parties;
create policy "joueur cree" on public.parties for insert to authenticated
  with check (cree_par = (select prive.mon_joueur()) and cree_par = any (joueurs));

drop policy if exists "joueur change" on public.parties;
create policy "joueur change" on public.parties for update to authenticated
  using (cree_par = (select prive.mon_joueur())
         and not exists (select 1 from public.cartes c where c.partie_id = id and c.joueur_id <> cree_par))
  with check (cree_par = (select prive.mon_joueur()) and cree_par = any (joueurs));

drop policy if exists "joueur supprime" on public.parties;
create policy "joueur supprime" on public.parties for delete to authenticated
  using (cree_par = (select prive.mon_joueur())
         and not exists (select 1 from public.cartes c where c.partie_id = id and c.joueur_id <> cree_par));

-- Un joueur ne remplit que sa carte, dans une partie où il joue.
-- (Si la partie n'existe plus, c'est la clé étrangère qui répond : l'app reconnaît cette erreur.)
drop policy if exists "joueur remplit" on public.cartes;
create policy "joueur remplit" on public.cartes for insert to authenticated
  with check (joueur_id = (select prive.mon_joueur())
              and not exists (select 1 from public.parties p
                              where p.id = partie_id and joueur_id <> all (p.joueurs)));

drop policy if exists "joueur corrige" on public.cartes;
create policy "joueur corrige" on public.cartes for update to authenticated
  using (joueur_id = (select prive.mon_joueur()))
  with check (joueur_id = (select prive.mon_joueur())
              and not exists (select 1 from public.parties p
                              where p.id = partie_id and joueur_id <> all (p.joueurs)));

-- 6. Temps réel : les autres téléphones voient les scores arriver -------------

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

-- 7. Les classements, toujours à jour : ils se recalculent à chaque lecture ----

-- Arrondi à une décimale, comme dans src/stats.js (−2,25 donne −2,2)
create or replace function prive.arrondi(x numeric) returns numeric
language sql immutable set search_path = ''
as $$ select round(floor(x * 10 + 0.5) / 10, 1) $$;
revoke all on function prive.arrondi(numeric) from public, anon;
grant execute on function prive.arrondi(numeric) to authenticated;

-- Une partie : stroke play brut, le moins de coups gagne. Pas de rang tant que la carte n'est pas complète.
create or replace view public.classement_parties with (security_invoker = true) as
select r.*,
       case when r.complete then rank() over (partition by r.partie_id, r.complete order by r.score) end as rang
from (
  select c.partie_id,
         p.jour,
         p.parcours,
         p.nb_trous,
         c.joueur_id,
         j.nom as joueur,
         t.trous_joues,
         t.score,
         t.ecart_au_par,
         t.putts,
         t.trous_joues = p.nb_trous as complete,
         c.finie_le
  from public.cartes c
  join public.parties p on p.id = c.partie_id and c.joueur_id = any (p.joueurs)
  join public.joueurs j on j.id = c.joueur_id
  cross join lateral (
    select count(*)::int                                           as trous_joues,
           sum((v ->> 's')::int)::int                              as score,
           sum((v ->> 's')::int - p.pars[num::int])::int           as ecart_au_par,
           sum((v ->> 'p')::int)::int                              as putts
    from jsonb_each(c.trous) as x (num, v)
    where v ->> 's' is not null and num::int <= p.nb_trous
  ) t
) r;

-- Une journée : même règle, tous groupes confondus, sur les parties complètes de 18 trous.
create or replace view public.classement_jours with (security_invoker = true) as
select jour,
       joueur_id,
       joueur,
       sum(score)::int        as score,
       sum(ecart_au_par)::int as ecart_au_par,
       rank() over (partition by jour order by sum(ecart_au_par)) as rang
from public.classement_parties
where trous_joues = 18
group by jour, joueur_id, joueur;

-- Le classement général : le plus régulier par rapport au par (même règle que classement() dans src/stats.js).
--   ecart_moyen : écart moyen au par sur les parties de 18 trous
--   variation   : de combien de coups ses parties s'éloignent en moyenne de cet écart moyen
--   total       : ecart_moyen + variation, le plus petit est devant. Même total = même place.
-- Il faut 2 parties complètes pour être classé ; avant, rang et total sont vides.
create or replace view public.classement with (security_invoker = true) as
with completes as (
  select joueur_id, score, ecart_au_par as e from public.classement_parties where trous_joues = 18
), moyennes as (
  select joueur_id, count(*)::int as parties, prive.arrondi(avg(e)) as ecart_moyen,
         prive.arrondi(avg(score)) as score_moyen, min(e) as meilleure, max(e) as moins_bonne
  from completes group by joueur_id
), variations as (
  select m.joueur_id, prive.arrondi(avg(abs(c.e - m.ecart_moyen))) as variation
  from completes c join moyennes m using (joueur_id)
  where m.parties >= 2 group by m.joueur_id
), totaux as (
  select j.id as joueur_id, j.nom as joueur, j.ordre, coalesce(m.parties, 0) as parties,
         m.ecart_moyen + v.variation as total, m.ecart_moyen, v.variation,
         m.score_moyen, m.meilleure, m.moins_bonne
  from public.joueurs j
  left join moyennes m on m.joueur_id = j.id
  left join variations v on v.joueur_id = j.id
  where j.actif and (j.role = 'joueur' or m.parties > 0)  -- un directeur qui ne joue pas n'apparaît pas
)
select case when total is not null then rank() over (order by total) end as rang,
       total is not null and count(*) over (partition by total) > 1      as ex_aequo,
       joueur_id, joueur, total, ecart_moyen, variation, score_moyen, meilleure, moins_bonne, parties
from totaux
order by total nulls last, ordre;

-- Une ligne par trou joué, pratique pour exporter vers Excel
create or replace view public.trous_detail with (security_invoker = true) as
select p.jour,
       p.parcours,
       j.nom  as joueur,
       t.trou,
       t.par,
       t.score,
       t.putts,
       case t.v ->> 'f' when '1' then 'touché' when '0' then 'manqué' end as fairway,
       case when t.score is null then null
            when case when t.putts is not null then t.score - t.putts <= t.par - 2
                      when t.score <= t.par - 2 then true
                      else (t.v ->> 'g')::boolean end then 'touché'
            when t.putts is not null or t.v ->> 'g' is not null then 'manqué' end as green,
       case t.v ->> 'b' when '1' then 'sauvé' when '2' then 'raté' end    as bunker
from public.cartes c
join public.parties p on p.id = c.partie_id
join public.joueurs j on j.id = c.joueur_id
cross join lateral (
  select num::int as trou, p.pars[num::int] as par, (v ->> 's')::int as score, (v ->> 'p')::int as putts, v
  from jsonb_each(c.trous) as x (num, v)
) t
order by p.jour, p.id, j.ordre, t.trou;

revoke all on public.classement, public.classement_parties, public.classement_jours, public.trous_detail
  from anon, authenticated;
grant select on public.classement, public.classement_parties, public.classement_jours, public.trous_detail
  to authenticated;

-- 8. Relier un compte à un joueur : à lancer depuis SQL Editor uniquement --------

create or replace function prive.ajouter_joueur(email text, nom text, role text default 'joueur') returns text
language plpgsql set search_path = ''
as $$
declare le_compte uuid;
begin
  select u.id into le_compte from auth.users u where lower(u.email) = lower(trim(ajouter_joueur.email));
  if le_compte is null then
    raise exception 'Aucun compte avec l''e-mail %. Créez-le d''abord dans Authentication > Users.', email;
  end if;
  insert into public.joueurs as j (nom, role, compte, ordre)
  values (trim(ajouter_joueur.nom), ajouter_joueur.role, le_compte,
          (select coalesce(max(x.ordre) + 1, 0) from public.joueurs x))
  on conflict (compte) do update set nom = excluded.nom, role = excluded.role, actif = true;
  return trim(ajouter_joueur.nom) || ' : ' || ajouter_joueur.role;
end $$;
revoke all on function prive.ajouter_joueur(text, text, text) from public, anon, authenticated;
