/* Tout ce qui parle à Supabase est ici. Les tables et les droits : supabase/schema.sql. */
import { createClient, isAuthRetryableFetchError } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;
const SESSION = 'golf.session';

export const configure = Boolean(url && key);
export const REFUSE = '42501'; // Postgres : droit refusé
export const DISPARU = '23503'; // Postgres : la partie n'existe plus

const sb = configure ? createClient(url, key, { auth: { storageKey: SESSION } }) : null;
const delai = () => AbortSignal.timeout(20000);

/* L'identifiant du compte connecté, null s'il faut se connecter. Sans réseau : une erreur. */
export async function session() {
  const { data, error } = await sb.auth.getSession();
  if (data.session) return data.session.user.id;
  if (isAuthRetryableFetchError(error)) throw error;
  return null;
}

/* Renvoie null si tout va bien, sinon le message à afficher */
export async function entrer(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (!error) return null;
  if (error.code === 'invalid_credentials') return 'E-mail ou mot de passe incorrect.';
  if (error.code === 'email_not_confirmed') return "Ce compte n'est pas encore confirmé. Prévenez le capitaine.";
  if (error.status === 429) return 'Trop d’essais. Attendez quelques minutes.';
  return 'Connexion impossible. Vérifiez le réseau puis réessayez.';
}

export async function sortir() {
  arreter();
  await sb.auth.signOut({ scope: 'local' }).catch(() => {});
  localStorage.removeItem(SESSION); // même sans réseau, le téléphone oublie le compte
}

/* Supabase renvoie 1000 lignes au maximum par requête : on lit page par page */
async function toutLire(table, ordre) {
  const lignes = [];
  for (;;) {
    let q = sb.from(table).select('*');
    for (const c of ordre) q = q.order(c);
    const { data, error } = await q.range(lignes.length, lignes.length + 999).abortSignal(delai());
    if (error) throw error;
    lignes.push(...data);
    if (data.length < 1000) return lignes;
  }
}
export async function lire() {
  const [joueurs, parties, cartes] = await Promise.all([
    toutLire('joueurs', ['id']),
    toutLire('parties', ['id']),
    toutLire('cartes', ['partie_id', 'joueur_id']),
  ]);
  return { joueurs, parties, cartes };
}

/* Ce qui bouge pendant une partie : les parties récentes et leurs cartes */
export async function lireDirect(depuis, ids) {
  const [p, c] = await Promise.all([
    sb.from('parties').select('*').gte('jour', depuis).abortSignal(delai()),
    ids.length ? sb.from('cartes').select('*').in('partie_id', ids).abortSignal(delai()) : { data: [] },
  ]);
  if (p.error || c.error) throw p.error || c.error;
  return { parties: p.data, cartes: c.data };
}

export async function creerPartie(ligne) {
  const { error } = await sb.from('parties').upsert(ligne, { ignoreDuplicates: true }).abortSignal(delai());
  if (error) throw error;
}
export async function enregistrerCarte(ligne) {
  const { error } = await sb.from('cartes').upsert(ligne).abortSignal(delai());
  if (error) throw error;
}
export async function supprimerPartie(id) {
  const { error } = await sb.from('parties').delete().eq('id', id).abortSignal(delai());
  if (error) throw error;
}

/* Temps réel : change(table, ligne, supprimée) à chaque modification, retour() après une coupure */
let canal;
export function ecouter(change, retour) {
  if (canal) return;
  let premier = true;
  canal = sb.channel('equipe');
  for (const table of ['joueurs', 'parties', 'cartes'])
    canal.on('postgres_changes', { event: '*', schema: 'public', table }, (m) =>
      m.eventType === 'DELETE' ? change(table, m.old, true) : change(table, m.new, false),
    );
  canal.subscribe((etat) => {
    if (etat !== 'SUBSCRIBED') return;
    if (!premier) retour();
    premier = false;
  });
}
function arreter() {
  if (canal) sb.removeChannel(canal);
  canal = null;
}
