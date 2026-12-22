import { FB, H } from './parcours.js';
import { day } from './outils.js';

/* Exemple fictif, jamais enregistré */
export const X = (() => {
  let s = 77;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const players = [
    'Gérard',
    'Michel',
    'Alain',
    'Bernard',
    'Patrick',
    'Jean-Claude',
    'Daniel',
    'Philippe',
    'Christian',
    'Serge',
  ].map((n, i) => ({ id: 'x' + i, n, o: i }));
  const sk = [0.45, 0.2, 0.75, 0.5, 1.15, 0.6, 0.35, 0.85, 0.55, 0.95],
    pw = [0.3, 0.15, 0.2, 0.55, 0.4, 0.2, 0.35, 0.25, 0.6, 0.3];
  const rounds = [],
    cards = {},
    GR = [
      [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8, 9],
      ],
      [
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8, 9],
      ],
      [
        [0, 5, 7],
        [2, 3, 9],
        [1, 4, 6, 8],
      ],
      [
        [0, 1, 9],
        [2, 4, 6],
        [3, 5, 7, 8],
      ],
    ];
  [-21, -14, -7, 0].forEach((d, i) =>
    GR[i].forEach((g, j) =>
      rounds.push({
        id: 'r' + i + j,
        d: day(d),
        c: 'Golf de Fontainebleau',
        pars: FB,
        g: g.map((k) => 'x' + k),
        t: -j,
        ri: i,
      }),
    ),
  );
  rounds.forEach((R) =>
    players.forEach((p, i) => {
      if (!R.g.includes(p.id)) return;
      const h = {},
        end = R.ri < 3 ? 18 : [6, 6, 18, 11, 18, 11, 18, 11, 11, 6][i];
      for (const n of H.slice(0, end)) {
        const par = FB[n - 1],
          g = r() > 0.3 + sk[i] * 0.42,
          pt = g ? (r() < 0.14 ? 1 : r() < pw[i] * 0.6 ? 3 : 2) : r() < 0.38 ? 1 : r() < pw[i] * 0.4 ? 3 : 2;
        const v = g ? par - 2 + pt : par - 1 + pt + (r() < sk[i] * 0.22 ? 1 : 0),
          o = { s: v, p: pt };
        if (par > 3) o.f = r() > 0.25 + sk[i] * 0.35 ? 1 : 0;
        if (!g && r() < 0.3) o.b = pt < 2 ? 1 : 2;
        h[n] = o;
      }
      cards[R.id + '~' + p.id] = { r: R.id, p: p.id, h };
    }),
  );
  return { players, rounds, cards };
})();
