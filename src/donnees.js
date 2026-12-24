/* Les données en mémoire, dans la même forme que les tables Supabase,
   et tout ce qui les modifie : saisie, envoi, gardé sur le téléphone sans réseau. */
import * as base from './base.js';
import { FB, PARCOURS } from './parcours.js';
import { exemple, simuler, avancer } from './exemple.js';

export const D = { joueurs: [], parties: [], cartes: {}, moi: null, demo: false };
let compte = null, // compte Supabase connecté
  pret = false, // vrai quand Supabase a répondu
  envoi = false,
  minuteur,
  prevenir = () => {};
let attente = {}; // ce qui n'est pas encore dans Supabase
export const surChangement = (f) => (prevenir = f);

const memoire = {
  lire(k) {
    try {
      return JSON.parse(localStorage.getItem('golf.' + k + '.' + compte));
    } catch {
      return null;
    }
  },
  ecrire(k, v) {
    try {
      localStorage.setItem('golf.' + k + '.' + compte, JSON.stringify(v));
    } catch {}
  },
};
const cle = (p, j) => p + '~' + j;
export const jourLocal = (d = new Date()) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');

/* ---- Lire ---- */

const VIDE = { s: null, p: null, f: null, b: 0, g: null };
/* La carte d'un joueur : 18 trous, avec les pars de la partie */
export function carteDe(partie, joueur) {
  const l =
      D.demo && partie.auto
        ? avancer(joueur, partie)
        : D.demo && partie.direct && joueur !== D.moi
          ? simuler(joueur, D.cartes[cle(partie.id, D.moi)])
          : D.cartes[cle(partie.id, joueur)],
    c = FB.map((_, i) => ({ ...VIDE, ...l?.trous[i + 1] }));
  c.pars = partie.pars;
  c.partie = partie;
  c.finie = l?.finie_le ?? null;
  c.la = !!l || partie.cree_par === joueur; // a démarré la partie, ou l'a acceptée
  return c;
}
const recent = (a, b) => (a.jour !== b.jour ? (a.jour < b.jour ? 1 : -1) : a.cree_le < b.cree_le ? 1 : -1);
export const parties = () => [...D.parties].sort(recent);
const miennes = () => parties().filter((p) => p.joueurs.includes(D.moi));
/* Ma partie en cours : la dernière d'aujourd'hui ou d'hier que j'ai démarrée, acceptée ou remplie,
   si je ne l'ai pas finie */
const hier = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return jourLocal(d);
};
export function courante() {
  const touchee = (x) => Date.parse(D.cartes[cle(x.id, D.moi)]?.maj_le ?? x.cree_le),
    p = miennes()
      .filter((x) => x.jour >= hier() && carteDe(x, D.moi).la)
      .sort((a, b) => touchee(b) - touchee(a))[0];
  return p && !carteDe(p, D.moi).finie ? p : null;
}
export const derniereFinie = () => miennes().find((p) => carteDe(p, D.moi).finie) || null;
/* Ma dernière partie, si elle est récente et que quelqu'un joue encore */
export const enJeu = (p) => p.jour >= hier() && p.joueurs.some((j) => !carteDe(p, j).finie);
/* Les parties du jour où quelqu'un joue encore */
export const enDirect = () => parties().filter((p) => p.jour === jourLocal() && enJeu(p));
/* Une partie démarrée par un autre joueur, que je n'ai pas encore acceptée */
export const invitation = () => enDirect().find((p) => p.joueurs.includes(D.moi) && !carteDe(p, D.moi).la) || null;
/* Pour le capitaine : une partie vient de démarrer */
export const depart = () => enDirect().find((p) => p.cree_par !== D.moi && !vues.includes(p.id)) || null;
/* Notifications fermées sur ce téléphone */
let vues = [];
export const estVue = (p) => vues.includes(p.id);
export function marquerVue(p) {
  vues = [...vues, p.id].slice(-50);
  if (!D.demo) memoire.ecrire('vues', vues);
  prevenir();
}
export const commencee = (p, j) => carteDe(p, j).some((h) => h.s);
export const supprimable = (p) =>
  p.cree_par === D.moi && !p.joueurs.some((j) => j !== D.moi && D.cartes[cle(p.id, j)]);

/* ---- Modifier ---- */

function garder(k, x) {
  if (D.demo) return;
  delete attente[k];
  attente[k] = x;
  memoire.ecrire('attente', attente);
  memoire.ecrire('cache', { joueurs: D.joueurs, parties: D.parties, cartes: D.cartes, moi: D.moi });
  plusTard(600);
}
export function nouvellePartie(adversaires, nb_trous) {
  const p = {
    id: crypto.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2),
    jour: jourLocal(),
    parcours: PARCOURS,
    pars: FB,
    nb_trous,
    joueurs: [D.moi, ...adversaires],
    cree_par: D.moi,
    cree_le: new Date().toISOString(),
  };
  D.parties.push(D.demo ? { ...p, direct: true } : p);
  garder('partie ' + p.id, { type: 'partie', ligne: p });
  prevenir();
  return p;
}
export function enregistrer(partie, carte, finie = false) {
  const trous = {};
  carte.slice(0, partie.nb_trous).forEach((h, i) => {
    const x = {};
    if (h.s) x.s = h.s;
    if (h.s && h.p != null) x.p = h.p;
    if (h.f != null) x.f = h.f;
    if (h.b) x.b = h.b;
    if (h.s && h.p == null && h.g != null) x.g = h.g;
    if (Object.keys(x).length) trous[i + 1] = x;
  });
  const maintenant = new Date().toISOString(),
    k = cle(partie.id, D.moi),
    ligne = {
      partie_id: partie.id,
      joueur_id: D.moi,
      trous,
      finie_le: finie ? maintenant : null,
      maj_le: maintenant,
    };
  D.cartes[k] = ligne;
  garder('carte ' + k, { type: 'carte', ligne });
  prevenir();
}
/* Accepter une invitation : ma carte, encore vide, part dans la base. Les autres voient que je suis là. */
export const accepter = (partie) => enregistrer(partie, carteDe(partie, D.moi));
export function supprimer(partie) {
  oublierPartie(partie.id);
  delete attente['partie ' + partie.id];
  delete attente['carte ' + cle(partie.id, D.moi)];
  garder('suppr ' + partie.id, { type: 'suppr', ligne: { id: partie.id } });
  prevenir();
}
function oublierPartie(id) {
  D.parties = D.parties.filter((p) => p.id !== id);
  for (const k of Object.keys(D.cartes)) if (k.startsWith(id + '~')) delete D.cartes[k];
}

/* ---- Envoyer ---- */

function plusTard(ms) {
  clearTimeout(minuteur);
  minuteur = setTimeout(envoyer, ms);
}
const ACTIONS = {
  partie: base.creerPartie,
  carte: base.enregistrerCarte,
  suppr: (l) => base.supprimerPartie(l.id),
};
async function envoyer() {
  if (!pret || envoi || D.demo) return;
  const qui = compte,
    k = Object.keys(attente).find(
      (x) => !attente[x].refus && !attente['partie ' + attente[x].ligne.partie_id]?.refus,
    );
  if (!k) return prevenir();
  const x = attente[k];
  let ms = 50;
  envoi = true;
  try {
    await ACTIONS[x.type](x.ligne);
    if (qui === compte && attente[k] === x) delete attente[k];
  } catch (e) {
    if (qui === compte) {
      if (e.code === base.DISPARU && x.type === 'carte') {
        if (attente[k] === x) delete attente[k]; // la partie a été supprimée entre-temps
        oublierPartie(x.ligne.partie_id);
      } else if (e.code === base.REFUSE && !(await base.session().catch(() => true))) {
        pret = false;
        D.expiree = true; // la connexion a expiré : rien n'est perdu, l'envoi reprendra
      } else if (e.code === base.REFUSE || /^2[23]/.test(e.code || '')) x.refus = true;
      else ms = 10000; // pas de réseau : on réessaiera
    }
  }
  envoi = false;
  if (qui !== compte) return plusTard(50);
  memoire.ecrire('attente', attente);
  prevenir();
  plusTard(ms);
}
export function etatEnvoi() {
  if (D.demo) return "Joueurs et scores fictifs, pour l'exemple.";
  const l = Object.values(attente);
  if (l.some((x) => x.refus)) return "Supabase a refusé un enregistrement. Gardé sur ce téléphone : prévenez le capitaine.";
  if (!l.length) return pret ? 'Tout est enregistré.' : 'Pas de connexion : dernières données connues.';
  return pret && navigator.onLine !== false
    ? 'Envoi en cours…'
    : 'Pas de connexion : gardé sur ce téléphone, envoi automatique au retour.';
}
export const toutEnvoye = () => !Object.keys(attente).length;

/* ---- Suivre en direct ---- */

/* Le temps réel de Supabase envoie chaque score dès qu'il arrive. En plus, on relit les parties
   en jeu toutes les 5 secondes : si le temps réel tombe, les scores arrivent quand même. */
let suivi,
  lecture = false;
function suivre(ms = 5000) {
  clearTimeout(suivi);
  suivi = setTimeout(relire, ms);
}
async function relire() {
  if (D.demo || !compte) return;
  if (document.hidden || !pret || lecture) return suivre();
  const qui = compte,
    ids = D.parties.filter(enJeu).map((p) => p.id);
  lecture = true;
  try {
    const r = await base.lireDirect(hier(), ids);
    if (qui === compte && pret) {
      for (const l of r.parties) recu('parties', l);
      for (const l of r.cartes) recu('cartes', l);
      const coupe = D.coupe;
      D.coupe = false;
      D.vuLe = new Date();
      if (ids.length || coupe) prevenir();
    }
  } catch {
    if (qui === compte) {
      D.coupe = true;
      prevenir();
    }
  }
  lecture = false;
  if (qui === compte) suivre(D.coupe || D.parties.some(enJeu) ? 5000 : 10000);
}
export function etatDirect() {
  if (D.demo) return "Exemple : les scores des autres sont fictifs.";
  const h = D.vuLe?.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  if (D.coupe || !pret || navigator.onLine === false)
    return 'Connexion perdue : ' + (h ? 'scores des autres reçus à ' + h + '.' : 'derniers scores connus.');
  return 'En direct, à jour à ' + h + '.';
}

/* ---- Se connecter ---- */

/* Remet par-dessus les données reçues ce qui n'est pas encore envoyé */
function installer({ joueurs, parties: P, cartes }) {
  D.joueurs = joueurs;
  D.parties = P;
  D.cartes = Array.isArray(cartes)
    ? Object.fromEntries(cartes.map((l) => [cle(l.partie_id, l.joueur_id), l]))
    : cartes;
  for (const { type, ligne } of Object.values(attente)) {
    if (type === 'partie' && !D.parties.some((p) => p.id === ligne.id)) D.parties.push(ligne);
    if (type === 'carte') D.cartes[cle(ligne.partie_id, ligne.joueur_id)] = ligne;
    if (type === 'suppr') oublierPartie(ligne.id);
  }
}
async function charger() {
  const qui = compte,
    r = await base.lire();
  if (qui !== compte) return false;
  const moi = r.joueurs.find((j) => j.compte === compte);
  if (!moi) return false;
  installer(r);
  D.moi = moi.id;
  D.expiree = false;
  D.coupe = false;
  D.vuLe = new Date();
  pret = true;
  memoire.ecrire('cache', { joueurs: D.joueurs, parties: D.parties, cartes: D.cartes, moi: D.moi });
  base.ecouter(recu, () => reveiller());
  prevenir();
  plusTard(50);
  suivre();
  return true;
}
function recu(table, l, supprimee) {
  if (D.demo || !pret) return;
  const pareil = (a) => a && JSON.stringify(a) === JSON.stringify(l);
  if (table === 'cartes') {
    const k = cle(l.partie_id, l.joueur_id);
    if (attente['carte ' + k] || (!supprimee && pareil(D.cartes[k]))) return;
    if (supprimee) delete D.cartes[k];
    else if (!(l.joueur_id === D.moi && Date.parse(D.cartes[k]?.maj_le) > Date.parse(l.maj_le))) D.cartes[k] = l;
  } else if (table === 'parties') {
    if (!supprimee && pareil(D.parties.find((p) => p.id === l.id))) return;
    if (supprimee) oublierPartie(l.id);
    else if (!attente['suppr ' + l.id]) D.parties = [...D.parties.filter((p) => p.id !== l.id), l];
  } else D.joueurs = [...D.joueurs.filter((j) => j.id !== l.id), ...(supprimee ? [] : [l])];
  prevenir();
}
/* 'ok', 'connexion' (il faut se connecter) ou 'inconnu' (compte relié à aucun joueur) */
export async function ouvrir(rapide) {
  if (!base.configure) return 'connexion';
  let id;
  if (rapide) {
    /* Au lancement : la copie de ce téléphone s'affiche tout de suite, reveiller() vérifie la session ensuite */
    const dernier = localStorage.getItem('golf.compte');
    if (dernier && localStorage.getItem('golf.cache.' + dernier)) id = dernier;
  }
  try {
    id ??= await base.session();
  } catch {
    id = localStorage.getItem('golf.compte'); // sans réseau : le dernier compte de ce téléphone
  }
  if (!id) return 'connexion';
  D.demo = false;
  compte = id;
  attente = memoire.lire('attente') || {};
  vues = memoire.lire('vues') || [];
  for (const x of Object.values(attente)) delete x.refus;
  localStorage.setItem('golf.compte', id);
  const copie = memoire.lire('cache');
  if (copie?.moi) {
    installer(copie);
    D.moi = copie.moi;
    prevenir();
    reveiller();
    return 'ok';
  }
  try {
    if (await charger()) return 'ok';
  } catch {
    return 'reseau';
  }
  await quitter();
  return 'inconnu';
}
export async function reveiller() {
  if (D.demo || !compte) return;
  const qui = compte;
  try {
    const id = await base.session();
    if (qui !== compte) return;
    if (!id) {
      pret = false;
      D.expiree = true;
      return prevenir();
    }
    if (id !== compte) return void (await ouvrir()); // un autre compte est connecté : ses données à lui
    if (!(await charger()) && qui === compte) {
      D.expiree = true; // le compte a été retiré de l'équipe
      prevenir();
    }
  } catch {
    if (qui !== compte) return;
    pret = false;
    prevenir();
    clearTimeout(minuteur);
    minuteur = setTimeout(reveiller, 15000);
  }
}
export async function quitter() {
  const demo = D.demo;
  clearTimeout(minuteur);
  clearTimeout(suivi);
  if (!demo && compte) {
    localStorage.removeItem('golf.cache.' + compte); // les scores non envoyés, eux, restent
    localStorage.removeItem('golf.compte');
  }
  compte = null;
  pret = false;
  attente = {};
  vues = [];
  Object.assign(D, { joueurs: [], parties: [], cartes: {}, moi: null, demo: false, expiree: false, coupe: false, vuLe: null });
  if (!demo && base.configure) await base.sortir();
}
/* Dans l'exemple, une partie démarre après 3 secondes : une invitation pour le joueur,
   une partie à suivre pour le capitaine */
export function voirExemple(capitaine) {
  Object.assign(D, exemple(), { demo: true });
  vues = [];
  prevenir();
  clearTimeout(suivi);
  suivi = setTimeout(() => {
    if (!D.demo || (!capitaine && courante())) return;
    const p = {
      id: 'exemple',
      jour: jourLocal(),
      parcours: PARCOURS,
      pars: FB,
      nb_trous: 18,
      joueurs: capitaine ? ['x1', 'x2', 'x3'] : ['x1', D.moi, 'x2'],
      cree_par: 'x1',
      cree_le: new Date().toISOString(),
      [capitaine ? 'auto' : 'direct']: true,
    };
    D.parties.push(p);
    prevenir();
    if (capitaine) battre(p);
  }, 3000);
}
function battre(p) {
  suivi = setTimeout(() => {
    if (!D.demo) return;
    prevenir();
    if (enJeu(p)) battre(p);
  }, 1000);
}
