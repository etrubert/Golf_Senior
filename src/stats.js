/* Calcul des statistiques et du résultat des parties */
import { H } from './parcours.js';
import { esc, f1, pc } from './outils.js';
import { round, mem, card, and, of, team } from './etat.js';

export function stats(list) {
  const t = {
    n: 0,
    tot: 0,
    diff: 0,
    fw: 0,
    fa: 0,
    g: 0,
    ga: 0,
    pt: 0,
    pa: 0,
    u: 0,
    ua: 0,
    b: 0,
    ba: 0,
    dist: [0, 0, 0, 0, 0],
    full: [],
    by: {},
  };
  for (const c of list) {
    const R = round(c.r);
    if (!R) continue;
    let n = 0,
      tot = 0,
      par = 0;
    for (const k of H) {
      const h = c.h[k];
      if (!h || !h.s) continue;
      const P = R.pars[k - 1],
        d = h.s - P;
      n++;
      tot += h.s;
      par += P;
      const B = (t.by[P] ??= [0, 0]);
      B[0]++;
      B[1] += h.s;
      t.dist[d < -1 ? 0 : d < 2 ? d + 2 : 4]++;
      if (P > 3 && h.f != null) {
        t.fa++;
        t.fw += h.f;
      }
      if (h.p != null) {
        t.pa++;
        t.pt += h.p;
        t.ga++;
        if (h.s - h.p <= P - 2) t.g++;
        else {
          t.ua++;
          if (d <= 0) t.u++;
        }
      }
      if (h.b) {
        t.ba++;
        if (h.b === 1) t.b++;
      }
    }
    t.n += n;
    t.tot += tot;
    t.diff += tot - par;
    if (n === 18) t.full.push({ r: R, tot, diff: tot - par });
  }
  const q = (a, b) => (b ? a / b : null);
  t.v = {
    avg: t.full.length ? t.full.reduce((a, x) => a + x.tot, 0) / t.full.length : null,
    rate: t.n ? (t.diff / t.n) * 18 : null,
    fw: q(t.fw, t.fa),
    gir: q(t.g, t.ga),
    putt: t.pa ? (t.pt / t.pa) * 18 : null,
    ud: q(t.u, t.ua),
    ss: q(t.b, t.ba),
  };
  t.full.sort((a, b) => (a.r.d < b.r.d ? -1 : 1));
  return t;
}
export const ST = [
  ['avg', 'Score brut moyen', f1, 0],
  ['fw', 'Fairways touchés', pc, 1],
  ['gir', 'Greens en régulation', pc, 1],
  ['putt', 'Putts pour 18 trous', f1, 0],
  ['ud', 'Up & down réussis', pc, 1],
  ['ss', 'Sorties de bunker sauvées', pc, 1],
];

/* Classement général : le plus régulier par rapport au par.
   moy   : écart moyen au par sur les parties de 18 trous
   ecart : de combien de coups ses parties s'éloignent en moyenne de cette moyenne
   val   : moy + ecart, le plus petit est devant. Même valeur = même place, sans départage. */
export const PARTIES_MIN = 2; // une seule partie ne dit rien de la régularité

export function classement() {
  const L = team().map((p) => {
    const t = stats(of(p.id).map((r) => card(r.id, p.id))),
      d = t.full.map((x) => x.diff),
      mean = (a) => Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10;
    if (d.length < PARTIES_MIN) return { p, t };
    const moy = mean(d),
      ecart = mean(d.map((x) => Math.abs(x - moy)));
    return {
      p,
      t,
      moy,
      ecart,
      val: Math.round((moy + ecart) * 10) / 10,
      best: Math.min(...d),
      worst: Math.max(...d),
    };
  });
  const classes = L.filter((x) => x.val != null).sort((a, b) => a.val - b.val);
  for (const x of classes) {
    x.rang = classes.findIndex((y) => y.val === x.val) + 1;
    x.egal = classes.filter((y) => y.val === x.val).length > 1;
  }
  return { classes, attente: L.filter((x) => x.val == null) };
}

/* Résultat d'une partie : total, trous gagnés, vainqueur */
export const res = (r) => {
  const L = mem(r)
    .map((p) => ({ p, c: card(r.id, p.id) }))
    .map((x) => ({ ...x, t: stats([x.c]), w: 0 }));
  for (const k of H) {
    const v = L.map((x) => x.c.h[k]?.s);
    if (L.length < 2 || v.some((x) => !x)) continue;
    const m = Math.min(...v);
    if (v.filter((x) => x === m).length === 1) L[v.indexOf(m)].w++;
  }
  const end = L.length > 0 && L.every((x) => x.t.n === 18),
    m = Math.min(...L.map((x) => x.t.tot)),
    win = end ? L.filter((x) => x.t.tot === m) : [];
  const nm = (l) => and(l.map((x) => esc(x.p.n)));
  return {
    L,
    end,
    win,
    title: !end
      ? nm(L)
      : win.length === L.length
        ? 'Égalité entre ' + nm(L)
        : nm(win) +
          (win.length > 1 ? ' gagnent contre ' : ' gagne contre ') +
          nm(L.filter((x) => !win.includes(x))),
  };
};
