/* Tout ce qui parle à Supabase est ici. Les tables sont créées par supabase/schema.sql. */
import { createClient, isAuthRetryableFetchError } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;
const email = import.meta.env.VITE_EMAIL_EQUIPE;

export const configured = Boolean(url && key && email);
export const DENIED = '42501'; // Postgres : droit refusé
export const GONE = '23503'; // Postgres : la partie ou le joueur n'existe plus

const sb = configured ? createClient(url, key) : null;

/* Correspondance entre les objets de l'app et les lignes des tables */
const TABLES = {
  players: {
    table: 'joueurs',
    order: ['id'],
    id: (l) => l.id,
    where: (id) => ({ id }),
    toRow: (id, x) => ({ id, nom: x.n, ordre: x.o, actif: !x.off }),
    fromRow: (l) => ({ n: l.nom, o: l.ordre, ...(l.actif ? {} : { off: true }) }),
  },
  rounds: {
    table: 'parties',
    order: ['id'],
    id: (l) => l.id,
    where: (id) => ({ id }),
    toRow: (id, x) => ({
      id,
      jour: x.d,
      parcours: x.c,
      pars: x.pars,
      joueurs: x.g,
      cree_le: new Date(x.t || Date.now()).toISOString(),
    }),
    fromRow: (l) => ({ d: l.jour, c: l.parcours, pars: l.pars, g: l.joueurs, t: Date.parse(l.cree_le) }),
  },
  cards: {
    table: 'cartes',
    order: ['partie_id', 'joueur_id'],
    id: (l) => l.partie_id + '~' + l.joueur_id,
    where: (id) => ({ partie_id: id.split('~')[0], joueur_id: id.split('~')[1] }),
    toRow: (id, x) => ({
      partie_id: x.r,
      joueur_id: x.p,
      trous: x.h,
      maj_le: new Date(x.t || Date.now()).toISOString(),
    }),
    fromRow: (l) => ({ r: l.partie_id, p: l.joueur_id, h: l.trous, t: Date.parse(l.maj_le) }),
  },
};

/* 'ok' : connecté, 'non' : il faut le code, 'reseau' : impossible de vérifier */
export async function session() {
  const { data, error } = await sb.auth.getSession();
  if (data.session) return 'ok';
  return isAuthRetryableFetchError(error) ? 'reseau' : 'non';
}

/* Renvoie null si tout va bien, 'code' si le code est faux, 'reseau' sinon */
export async function signIn(code) {
  const { error } = await sb.auth.signInWithPassword({ email, password: code });
  if (!error) return null;
  return error.code === 'invalid_credentials' ? 'code' : 'reseau';
}

export async function save(kind, id, data) {
  const { error } = await sb
    .from(TABLES[kind].table)
    .upsert(TABLES[kind].toRow(id, data))
    .abortSignal(AbortSignal.timeout(20000));
  if (error) throw error;
}

export async function remove(kind, id) {
  const { error } = await sb.from(TABLES[kind].table).delete().match(TABLES[kind].where(id));
  if (error) throw error;
}

/* Supabase renvoie 1000 lignes au maximum par requête : on lit page par page */
async function readAll({ table, order }) {
  const rows = [];
  for (;;) {
    let q = sb.from(table).select('*');
    for (const column of order) q = q.order(column);
    const { data, error } = await q.range(rows.length, rows.length + 999);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

export async function loadAll() {
  const [players, rounds, cards] = await Promise.all(Object.values(TABLES).map(readAll));
  const { players: P, rounds: R, cards: C } = TABLES;
  return {
    players: players.map((l) => ({ ...P.fromRow(l), id: l.id })),
    rounds: rounds.map((l) => ({ ...R.fromRow(l), id: l.id })),
    cards: Object.fromEntries(cards.map((l) => [C.id(l), C.fromRow(l)])),
  };
}

/* Temps réel : onChange à chaque modification, onReconnect après une coupure */
let channel;
export function listen(onChange, onReconnect) {
  if (channel) return;
  let first = true;
  channel = sb.channel('equipe');
  for (const [kind, t] of Object.entries(TABLES)) {
    channel.on('postgres_changes', { event: '*', schema: 'public', table: t.table }, (m) => {
      if (m.eventType === 'DELETE') onChange(kind, t.id(m.old));
      else onChange(kind, t.id(m.new), t.fromRow(m.new));
    });
  }
  channel.subscribe((state) => {
    if (state !== 'SUBSCRIBED') return;
    if (!first) onReconnect();
    first = false;
  });
}
