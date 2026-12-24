/* Tout ce qui parle à Supabase est ici. Les tables et les droits : supabase/schema.sql. */
import { createClient, isAuthRetryableFetchError } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;
const SESSION = 'golf.session';

export const configure = Boolean(url && key);
export const REFUSE = '42501'; // Postgres : droit refusé
export const DISPARU = '23503'; // Postgres : la partie n'existe plus

/* On arrive ici par le lien reçu par e-mail ? À lire avant createClient, qui efface l'adresse.
   On retient pour quel compte : le mot de passe d'un autre compte ne doit jamais être changé. */
const RECUP = 'golf.recup';
const lien = new URLSearchParams(location.hash.slice(1));
export const lienPerdu = lien.has('error_code') || lien.has('error');
if (lien.get('type') === 'recovery' && lien.get('access_token')) {
  try {
    const milieu = lien.get('access_token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    sessionStorage.setItem(RECUP, JSON.parse(atob(milieu)).sub);
  } catch {}
} else if (lienPerdu) history.replaceState(null, '', location.pathname + location.search);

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

/* Envoie l'e-mail avec le lien pour changer de mot de passe. Renvoie null si tout va bien, sinon le message. */
export async function oublie(email) {
  const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: location.origin + location.pathname });
  if (!error) return null;
  if (error.code === 'email_address_not_authorized') return "L'envoi d'e-mails n'est pas encore réglé dans Supabase. Prévenez le capitaine.";
  if (error.status === 429) return "Trop de demandes. Attendez un peu avant d'en refaire une.";
  if (error.code === 'email_address_invalid' || error.code === 'validation_failed') return 'Vérifiez votre adresse e-mail.';
  if (isAuthRetryableFetchError(error) && !error.status) return 'Pas de réponse de Supabase. Vérifiez le réseau puis réessayez.';
  return "L'e-mail n'a pas pu partir. Réessayez plus tard ou prévenez le capitaine.";
}
/* null : pas de changement en cours. true : on peut choisir le nouveau mot de passe. false : le lien n'a pas marché. */
export async function recuperation() {
  const id = sessionStorage.getItem(RECUP);
  if (!id) return null;
  const bon = (await session().catch(() => null)) === id;
  if (!bon) finRecuperation();
  return bon;
}
export const finRecuperation = () => sessionStorage.removeItem(RECUP);
export async function changerMotDePasse(password) {
  if (!(await recuperation())) return "Ce lien n'est plus valable. Demandez-en un nouveau.";
  const { error } = await sb.auth.updateUser({ password });
  if (!error) {
    finRecuperation();
    return null;
  }
  if (error.code === 'same_password') return "Choisissez un mot de passe différent de l'ancien.";
  if (error.code === 'weak_password') return 'Ce mot de passe est trop simple. Ajoutez des lettres et des chiffres.';
  if (isAuthRetryableFetchError(error)) return 'Pas de réponse de Supabase. Vérifiez le réseau puis réessayez.';
  return "Le mot de passe n'a pas pu être changé. Demandez un nouveau lien.";
}

export async function sortir() {
  finRecuperation();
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
