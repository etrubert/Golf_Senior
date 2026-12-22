/* État de l'application.
   S : ce qui est affiché (onglet, joueur choisi...). D : les données de l'équipe.
   pend : les cartes gardées sur le téléphone en attendant l'envoi à Supabase. */
import { TEES } from './parcours.js';
import { ls } from './outils.js';
import { X } from './exemple.js';

export const S = { note: '', arm: '' };
export const D = { players: [], rounds: [], cards: {} };
export const pend = ls.get('pending') || {};
export const tee = () => (TEES[S.tee] ? S.tee : 'jaune');

export const cur = () => (S.demo ? X : D);
export const team = () =>
  cur()
    .players.filter((p) => !p.off)
    .sort((a, b) => a.o - b.o);
export const rounds = () =>
  [...cur().rounds].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : (b.t || 0) - (a.t || 0)));
export const card = (r, p) =>
  (S.demo ? null : pend[r + '~' + p]) || cur().cards[r + '~' + p] || { r, p, h: {} };
export const mem = (r) =>
    cur()
      .players.filter((p) => (r.g ? r.g.includes(p.id) : !p.off))
      .sort((a, b) => a.o - b.o),
  of = (id) => rounds().filter((r) => mem(r).some((p) => p.id === id));
export const and = (l) => (l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || '');
export const round = (id) => cur().rounds.find((r) => r.id === id);
