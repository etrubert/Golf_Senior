/* Calculs : stats, classement, green en régulation, bunker, résumé de partie */
import { FB } from './parcours.js';
import { D, carteDe, parties } from './donnees.js';

/* Recalculés par calculer() à chaque changement des données, rangés par identifiant de joueur */
export const J = {},
  SAISON = {},
  DERN = {};
const G = "#1D5430",
  M = "#37793F",
  L = "#DDEBB6",
  Y = "#FBE3A0",
  INK = "#14261A",
  MUT = "#52645A",
  RED = "#B92C21";
const PAL = [
  ["#CFE3A0", "#1D4A28"],
  ["#FBDC8C", "#4A3505"],
  ["#BFE0F4", "#123F5A"],
  ["#F6CDBB", "#6A2512"],
  ["#D9D3EE", "#3B2F68"],
];
const f1 = (x) => x.toLocaleString("fr-FR", { maximumFractionDigits: 1 }),
  pc = (x) => Math.round(x * 100) + "\u00a0%";
const sg = (x) => {
  const r = Math.round(x * 10) / 10;
  return r === 0 ? "Par" : (r > 0 ? "+" : "−") + f1(Math.abs(r));
};
const rg = (n) => (n === 1 ? "1er" : n + "e"),
  moy = (a) => a.reduce((x, y) => x + y, 0) / a.length,
  et = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : l[0]);
const tot = (c) => c.reduce((a, h) => a + (h.s || 0), 0);
/* Green en régulation : green atteint en (par - 2) coups ou moins, soit coups - putts <= par - 2.
   Avec les coups et les putts, la réponse est certaine ; sans les putts, on garde le choix du joueur (h.g). */
const estGir = (h, P) => (!h.s ? null : h.p != null ? h.s - h.p <= P - 2 : h.s <= P - 2 ? true : (h.g ?? null));
/* Bunker de green : il faut au moins un coup pour y aller et un pour en sortir. Avec un green en régulation,
   il n'est accepté que sur un par 5 atteint en 3 (bunker au 2e coup, green au 3e). */
const bunkerOk = (h, P) => {
  if (!h.s) return true;
  const max = h.p != null ? h.s - h.p : h.s;
  return max >= 2 && (!estGir(h, P) || (P === 5 && max >= 3));
};
const girOk = (h, P) => !!h.s && (h.p != null ? h.s - h.p <= P - 2 : h.s - (P - 2) <= 4 && (!h.b || P === 5));
const propre = (h, P) => {
  const x = { ...h };
  if (!x.s) {
    x.p = null;
    x.g = null;
  }
  if (x.p != null && x.p >= x.s) x.p = null;
  if (x.p != null || x.s <= P - 2) x.g = null;
  if (x.g && x.s - (P - 2) > 4) x.g = null;
  if (x.b && !bunkerOk(x, P)) x.b = 0;
  if (x.b === 1 && x.p > 1) x.b = 0;
  return x;
};
function stats(cs) {
  let fw = 0,
    fa = 0,
    g = 0,
    n = 0,
    pt = 0,
    pn = 0,
    u = 0,
    ua = 0,
    b = 0,
    ba = 0;
  const dist = [0, 0, 0, 0],
    by = { 3: [0, 0], 4: [0, 0], 5: [0, 0] };
  for (const c of cs)
    c.forEach((h, i) => {
      if (!h.s) return;
      const P = c.pars[i],
        d = h.s - P;
      if (h.p != null) {
        pt += h.p;
        pn++;
      }
      dist[d < 0 ? 0 : d < 2 ? d + 1 : 3]++;
      by[P] ??= [0, 0];
      by[P][0]++;
      by[P][1] += h.s;
      if (P > 3 && h.f != null) {
        fa++;
        fw += h.f;
      }
      const gr = estGir(h, P);
      if (gr != null) {
        n++;
        if (gr) g++;
        else {
          ua++;
          if (d <= 0) u++;
        }
      }
      if (h.b) {
        ba++;
        if (h.b === 1) b++;
      }
    });
  const q = (a, z) => (z ? a / z : null),
    full = cs.filter((c) => c.every((h) => h.s));
  return {
    avg: full.length ? moy(full.map(tot)) : null,
    ec: full.length ? moy(full.map(ecartPar)) : null,
    fw: q(fw, fa),
    gir: q(g, n),
    putt: pn ? (pt / pn) * 18 : null,
    pt: pn ? pt : null,
    ud: q(u, ua),
    ss: q(b, ba),
    dist,
    by,
  };
}
const ST = [
  ["avg", "Score moyen", f1, 0, "Total des coups sur 18 trous. Le moins de coups gagne."],
  ["fw", "Fairways", pc, 1, "Balle sur le fairway au départ, sur les par 4 et par 5."],
  ["gir", "Greens", pc, 1, "Green touché avec deux coups d'avance sur le par."],
  ["putt", "Putts", f1, 0, "Nombre de putts sur 18 trous."],
  ["ud", "Par sauvé green manqué", pc, 1, "Green manqué, mais par ou mieux quand même."],
  ["ss", "Bunkers", pc, 1, "Sortie de bunker suivie d'un seul putt au maximum."],
];
const LONG = {
  avg: "Score moyen",
  fw: "Fairways touchés",
  gir: "Greens touchés",
  putt: "Putts par partie",
  ud: "Par sauvé green manqué",
  ss: "Bunkers sauvés",
};
const vider = (o) => Object.keys(o).forEach((k) => delete o[k]);
const ecartPar = (c) => c.reduce((a, h, i) => a + (h.s ? h.s - c.pars[i] : 0), 0);
const arrondi = (x) => Math.round(x * 10) / 10;
/* Classement général : le plus régulier par rapport au par (même règle que la vue "classement" de Supabase).
   écart moyen au par + variation d'une partie à l'autre, sur les parties de 18 trous. Le plus petit est devant. */
const PARTIES_MIN = 2;
const regulier = (cs) => {
  if (cs.length < PARTIES_MIN) return null;
  const e = cs.map(ecartPar),
    m = arrondi(moy(e));
  return arrondi(m + arrondi(moy(e.map((x) => Math.abs(x - m)))));
};
function calculer() {
  [J, SAISON, DERN].forEach(vider);
  const P = parties().reverse();
  [...D.joueurs]
    .sort((a, b) => a.ordre - b.ordre || (a.id < b.id ? -1 : 1))
    .forEach((x, k) => {
      const c = P.filter((p) => p.joueurs.includes(x.id))
          .map((p) => carteDe(p, x.id))
          .filter((l) => l.some((h) => h.s)),
        full = c.filter((l) => l.every((h) => h.s));
      J[x.id] = { n: x.nom, k, actif: x.actif, role: x.role, c, full };
      SAISON[x.id] = { ...stats(c), val: regulier(full) };
      const d = full.slice(-1);
      DERN[x.id] = { ...stats(d), val: d.length ? ecartPar(d[0]) : null };
    });
}
/* L'équipe : un capitaine qui ne joue pas n'y apparaît pas */
const equipe = () => Object.keys(J).filter((i) => J[i].actif && (J[i].role === "joueur" || J[i].c.length)).sort((a, b) => J[a].k - J[b].k);
const vals = (T, k) =>
  equipe()
    .map((i) => T[i][k])
    .filter((v) => v != null);
const pos = (T, s, v) => {
  const a = vals(T, s[0]),
    lo = Math.min(...a),
    hi = Math.max(...a),
    r = hi > lo ? (v - lo) / (hi - lo) : 0.5;
  return 6 + 70 * (s[3] ? r : 1 - r);
};
const best = (T, s) => (s[3] ? Math.max : Math.min)(...vals(T, s[0])),
  worst = (T, s) => (s[3] ? Math.min : Math.max)(...vals(T, s[0]));
const rang = (T, i) => 1 + equipe().filter((j) => T[j].val != null && T[j].val < T[i].val).length;
const vis = (i) => ({
  n: J[i].n,
  i: /[ -]./.test(J[i].n) ? J[i].n.split(/[ -]+/).map((x) => x[0]).join("").slice(0, 2) : J[i].n.slice(0, 2),
  ab: PAL[J[i].k % 5][0],
  af: PAL[J[i].k % 5][1],
});
const ecart = (T, i) =>
  ST.slice(1)
    .map((s) => {
      const a = vals(T, s[0]),
        m = moy(a),
        v = T[i][s[0]];
      if (v == null) return null;
      const sd = Math.sqrt(moy(a.map((x) => (x - m) ** 2))) || 1;
      return { s, z: (s[3] ? v - m : m - v) / sd };
    })
    .filter(Boolean)
    .sort((a, b) => b.z - a.z);
const tend = (i) => {
  const t = J[i].full.map(tot);
  if (t.length < 2) return [0, t.length ? "Une partie complète" : "Pas encore de partie complète"];
  const d = t[t.length - 1] - moy(t.slice(0, -1));
  return [d, Math.abs(d) < 0.5 ? "Stable" : d < 0 ? "En progrès" : "En baisse"];
};
const table = (c) =>
  [
    [0, 9, "Aller"],
    [9, 18, "Ret."],
  ].map(([a, z, t]) => {
    const l = c.slice(a, z);
    return {
      t,
      par: c.pars.slice(a, z).reduce((x, y) => x + y, 0),
      s: tot(l) || "–",
      p: l.some((h) => h.p != null) ? l.reduce((x, h) => x + (h.p || 0), 0) : "–",
      h: l.map((h, i) => {
        const P = c.pars[a + i],
          d = h.s - P;
        return {
          k: a + i + 1,
          par: P,
          s: h.s || "·",
          p: h.p ?? "·",
          f: P < 4 ? "–" : h.f == null ? "·" : h.f ? "✓" : "✗",
          g: !h.s || estGir(h, P) == null ? "·" : estGir(h, P) ? "✓" : "✗",
          b: !h.s ? "·" : h.b === 1 ? "✓" : h.b === 2 ? "✗" : "–",
          r: h.s && d < 0 ? "50%" : "3px",
          bd:
            !h.s || d === 0
              ? "0 solid transparent"
              : d < 0
                ? "2px solid " + RED
                : d === 1
                  ? "1.5px solid " + MUT
                  : "4px double " + INK,
        };
      }),
    };
  });
/* Les cartes de tous les joueurs d'une partie, côte à côte */
const direct = (partie, moi, vu) => {
  const l = [moi, ...partie.joueurs.filter((i) => i !== moi)].filter((i) => J[i]).map((i) => ({ i, c: carteDe(partie, i) })),
    nt = partie.nb_trous,
    nom = (i) => (i === moi ? "Vous" : J[i].n);
  return {
    js: l.map(({ i, c }) => {
      const n = c.filter((h) => h.s).length;
      return {
        ...vis(i),
        id: i,
        n: nom(i),
        sc: n ? tot(c) : "–",
        d: n ? sg(ecartPar(c)) : "",
        t: c.finie ? "Carte finie" : !c.la && !n && !D.demo ? "Pas encore là" : n + (n > 1 ? " trous" : " trou") + " sur " + nt,
        on: i === vu,
        bg: i === vu ? G : "#fff",
        fg: i === vu ? "#fff" : INK,
      };
    }),
    q: [0, 9].slice(0, nt / 9).map((a) => ({
      t: a ? "Ret." : "Aller",
      par: partie.pars.slice(a, a + 9).reduce((x, y) => x + y, 0),
      h: partie.pars.slice(a, a + 9).map((par, k) => ({ k: a + k + 1, par })),
      l: l.map(({ i, c }) => ({
        n: nom(i),
        t: tot(c.slice(a, a + 9)) || "–",
        c: c.slice(a, a + 9).map((h, k) => {
          const s = l.map((x) => x.c[a + k].s),
            seul = s.every(Boolean) && h.s === Math.min(...s) && s.filter((x) => x === h.s).length === 1;
          return { s: h.s || "·", bg: seul ? "#C3DD8B" : "transparent", w: seul ? 700 : 400 };
        }),
      })),
    })),
  };
};
const enDate = (j) => new Date(j + "T12:00");
const dateLongue = (j) => enDate(j).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }),
  dateCourte = (j) => enDate(j).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
  moisCourt = (j) => enDate(j).toLocaleDateString("fr-FR", { month: "short" });
const fiche = (i) => {
  const T = SAISON,
    t = T[i],
    e = ecart(T, i),
    [d, w] = tend(i),
    full = J[i].full,
    tt = full.map(tot),
    der = full.slice(-5),
    lo = Math.min(...der.map(ecartPar)),
    hi = Math.max(...der.map(ecartPar)),
    fin = full[full.length - 1],
    ou = (v, g) => (v == null ? "–" : g(v)),
    dm = Math.max(1, ...t.dist),
    nm = (l) => l.map((x) => LONG[x.s[0]].toLowerCase()).join(", "),
    cap = (x) => x[0].toUpperCase() + x.slice(1);
  const good = e.filter((x) => x.z > 0.3).slice(0, 2),
    weak = e
      .filter((x) => x.z < -0.3)
      .slice(-2)
      .reverse();
  return {
    ...vis(i),
    rk: t.val == null ? "–" : rg(rang(T, i)),
    sur: t.val == null ? "2 parties pour être classé" : "sur " + vals(T, "val").length,
    sc: ou(t.avg, f1),
    d: ou(t.ec, sg),
    putt: ou(t.putt, f1),
    min: tt.length ? Math.min(...tt) : "–",
    np: tt.length ? "en " + tt.length + (tt.length > 1 ? " parties" : " partie") : "pas encore",
    nb: t.dist.reduce((x, y) => x + y, 0),
    aBarres: der.length > 0,
    aTrous: t.dist.some(Boolean),
    lastL: fin ? "Votre partie du " + dateLongue(fin.partie.jour) : "Votre dernière partie complète",
    last: fin ? tot(fin) : "–",
    lastD: fin ? sg(ecartPar(fin)) + " par rapport au par" : "Pas encore de partie de 18 trous",
    tr:
      w === "Stable"
        ? "Stable sur sa dernière partie"
        : tt.length < 2
          ? w
          : w + " : " + f1(Math.abs(d)) + " coups de " + (d < 0 ? "moins" : "plus") + " que d'habitude",
    good: good.length ? cap(nm(good)) : "Aucun point fort marqué",
    weak: weak.length ? cap(nm(weak)) : "Rien de marqué",
    bars: der.map((c, k) => ({
      v: tot(c),
      d: sg(ecartPar(c)),
      j: dateCourte(c.partie.jour),
      h: 14 + ((ecartPar(c) - lo) / (hi - lo || 1)) * 70,
      bg: k === der.length - 1 ? G : "#A9CF72",
    })),
    vs: ST.filter((s) => t[s[0]] != null).map((s) => {
      const m = moy(vals(T, s[0])),
        v = t[s[0]];
      return { l: LONG[s[0]], v: s[2](v), m: s[2](m), p: pos(T, s, v), mp: pos(T, s, m), ball: "#fff", rim: G };
    }),
    dist: ["Birdie ou mieux", "Par", "Bogey", "Double ou plus"].map((l, k) => ({
      l,
      v: t.dist[k],
      p: Math.max(2, (t.dist[k] / dm) * 100),
      bg: [G, M, "#A9CF72", "#E9B949"][k],
    })),
    by: [3, 4, 5].map((p) => ({ l: "Par " + p, v: t.by[p][0] ? f1(t.by[p][1] / t.by[p][0]) : "–" })),
  };
};
const COL = ["#1D5430", "#D9771E", "#2B78B8"];
/* Fin de partie : tout est calculé à partir des vraies cartes, sur les trous remplis par tout le monde */
const bilan = (partie) => {
  const nt = partie.nb_trous,
    FB = partie.pars,
    ids = [D.moi, ...partie.joueurs.filter((i) => i !== D.moi && J[i])],
    K = ids.map((_, k) => k),
    vraies = ids.map((i) => carteDe(partie, i)),
    jo = FB.map((_, t) => t).filter((t) => t < nt && vraies.every((c) => c[t].s)),
    cs = vraies.map((c) => {
      const l = c.map((h, t) => (jo.includes(t) ? h : {}));
      l.pars = FB;
      return l;
    }),
    live = cs[0],
    n = jo.length;
  if (!n || ids.length < 2) return null;
  const T = cs.map(tot),
    S1 = cs.map((c) => stats([c])),
    nom = (k) => (k ? J[ids[k]].n : "Vous"),
    gagne = (t) => {
      const v = cs.map((c) => c[t].s),
        m = Math.min(...v);
      return v.filter((x) => x === m).length === 1 ? v.indexOf(m) : -1;
    };
  const W = ids.map((_, k) => jo.filter((t) => gagne(t) === k).length),
    min = Math.min(...T),
    win = K.filter((k) => T[k] === min),
    ord = [...K].sort((a, b) => T[a] - T[b]),
    par = jo.reduce((a, t) => a + FB[t], 0),
    cp = (x) => x + (x > 1 ? " coups" : " coup");
  const cum = cs.map((c) => {
      let a = 0;
      return jo.map((t) => (a += c[t].s - FB[t]));
    }),
    all = [0, ...cum.flat()],
    lo = Math.min(...all),
    hi = Math.max(...all, 1),
    y = (v) => 12 + ((hi - v) / (hi - lo || 1)) * 126,
    x = (k) => (n > 1 ? 6 + (k * 278) / (n - 1) : 145);
  const titre =
    win.length === K.length
      ? "Égalité parfaite"
      : win.length > 1
        ? et(win.map(nom)) + " à égalité"
        : win[0] === 0
          ? "Vous gagnez"
          : nom(win[0]) + " gagne";
  const r = [];
  const e = T[ord[1]] - T[ord[0]];
  r.push({
    l: "Résultat",
    v:
      win.length > 1
        ? titre + ", avec " + cp(min) + "."
        : titre +
          " avec " +
          cp(e) +
          " d'avance sur " +
          et(K.slice(1).filter((k) => T[ord[k]] === T[ord[1]]).map((k) => (ord[k] ? nom(ord[k]) : "vous"))) +
          ".",
  });
  if (win.length === 1) {
    const w = win[0];
    let k = n;
    while (k > 0 && cum.every((c, i) => i === w || c[k - 1] > cum[w][k - 1])) k--;
    r.push({
      l: "Le tournant",
      v:
        k === 0
          ? (w ? nom(w) + " est" : "Vous êtes") + " en tête du premier au dernier trou."
          : (w ? nom(w) + " prend" : "Vous prenez") +
            " la tête au trou " +
            (jo[k] + 1) +
            " et " +
            (w ? "la garde" : "la gardez") +
            " jusqu'au bout.",
    });
  }
  const mt = Math.max(...W);
  r.push({ l: "Trous gagnés seul", v: K.map((k) => nom(k) + " " + W[k]).join(", ") + "." });
  const dm = Math.min(...jo.map((t) => live[t].s - FB[t])),
    bt = jo.filter((t) => live[t].s - FB[t] === dm);
  r.push({
    l: "Vos meilleurs trous",
    v:
      dm > 0
        ? "Pas de par cette fois."
        : dm === 0
          ? bt.length + (bt.length > 1 ? " pars" : " par") + " sur " + n + (n > 1 ? " trous." : " trou.")
          : (dm === -1 ? "Birdie" : "Eagle ou mieux") +
            (bt.length > 1 ? " aux trous " : " au trou ") +
            et(bt.map((t) => t + 1)) +
            ".",
  });
  const pu = S1.map((s) => s.pt);
  if (cs.every((c) => c.every((h) => !h.s || h.p != null)))
    r.push({ l: "Au putting", v: K.map((k) => nom(k) + " " + pu[k]).join(", ") + "." });
  const lig = (l, v, f, hi) => {
      const a = v.filter((z) => z != null),
        b = (hi ? Math.max : Math.min)(...a),
        diff = a.some((z) => z !== b);
      return {
        l,
        c: v.map((z) => ({
          v: z == null ? "–" : f(z),
          bg: diff && z === b ? "#C3DD8B" : "transparent",
          w: diff && z === b ? 700 : 400,
        })),
      };
    },
    id = (z) => z;
  const js = ids.map((i, k) => ({
    ...vis(i),
    vous: nom(k),
    col: COL[k % COL.length],
    path:
      n > 1
        ? "M" + cum[k].map((v, m) => x(m).toFixed(1) + " " + (y(v) + (k - 1) * 1.5).toFixed(1)).join("L")
        : "M100 " + y(cum[k][0]) + "L190 " + y(cum[k][0]),
  }));
  return {
    titre,
    sous: (n === nt ? nt + " trous" : n + (n > 1 ? " trous remplis par tous" : " trou rempli par tous")) + ", par " + par,
    js,
    podium: ord.map((k) => ({
      ...js[k],
      sc: T[k],
      d: sg(T[k] - par),
      rk: rg(1 + T.filter((z) => z < T[k]).length),
      bg: T[k] === min ? Y : "#2C6640",
      fg: T[k] === min ? INK : "#fff",
    })),
    resume: r,
    dernier: jo[n - 1] + 1,
    axe: [...new Set([hi, 0, lo])]
      .filter((v, i, a) => v === 0 || Math.abs(y(v) - y(0)) > 16)
      .map((v) => ({ l: v === 0 ? "Par" : sg(v), y: y(v), p: "M0 " + y(v) + "H290" })),
    q: [
      [0, 9, "Aller"],
      [9, 18, "Ret."],
    ]
      .slice(0, nt / 9)
      .map(([a, z, t]) => ({
        t,
        par: FB.slice(a, z).reduce((u, v) => u + v, 0),
        h: FB.slice(a, z).map((p, i) => ({ k: a + i + 1, par: p })),
        l: vraies.map((c, k) => ({
          n: nom(k),
          t: tot(c.slice(a, z)) || "–",
          c: c.slice(a, z).map((h, i) => {
            const g = jo.includes(a + i) && gagne(a + i) === k;
            return { s: h.s || "·", bg: g ? "#C3DD8B" : "transparent", w: g ? 700 : 400 };
          }),
        })),
      })),
    stats: [
      lig("Coups", T, id, 0),
      lig("Trous gagnés", W, id, 1),
      lig(
        "Putts",
        pu,
        id,
        0,
      ),
      lig(
        "Fairways",
        S1.map((s) => s.fw),
        pc,
        1,
      ),
      lig(
        "Greens",
        S1.map((s) => s.gir),
        pc,
        1,
      ),
      lig(
        "Par sauvé green manqué",
        S1.map((s) => s.ud),
        pc,
        1,
      ),
      lig(
        "Bunkers sauvés",
        S1.map((s) => s.ss),
        pc,
        1,
      ),
      lig(
        "Birdies ou mieux",
        S1.map((s) => s.dist[0]),
        id,
        1,
      ),
      lig(
        "Pars",
        S1.map((s) => s.dist[1]),
        id,
        1,
      ),
      lig(
        "Bogeys",
        S1.map((s) => s.dist[2]),
        id,
        0,
      ),
      lig(
        "Doubles ou plus",
        S1.map((s) => s.dist[3]),
        id,
        0,
      ),
    ],
  };
};
/* Le club : la dernière partie de chacun face à la mienne, le classement général et le joueur juste devant */
const leClub = (moi) => {
  const eq = equipe(),
    cp = (x) => f1(x) + (x >= 2 ? " coups" : " coup"),
    nb = (x, m) => x + " " + m + (x > 1 ? "s" : ""),
    der = (i) => J[i].full[J[i].full.length - 1],
    mien = der(moi) ? tot(der(moi)) : null;
  const parties = eq
    .filter((i) => i !== moi)
    .map((i) => {
      const c = der(i);
      if (!c) return { ...vis(i), id: i, joue: false, sc: "–", s: Infinity, res: "Pas encore de partie de 18 trous" };
      const s = tot(c),
        e = c.map((h, t) => h.s - c.pars[t]),
        n = (f) => e.filter(f).length,
        eagles = n((d) => d < -1),
        birdies = n((d) => d === -1),
        bons = [eagles && nb(eagles, "eagle"), birdies && nb(birdies, "birdie")].filter(Boolean),
        putts = c.every((h) => h.p != null) ? c.reduce((a, h) => a + h.p, 0) : null,
        avant = J[i].full.slice(0, -1).map(tot);
      return {
        ...vis(i),
        id: i,
        joue: true,
        s,
        sc: s,
        d: sg(ecartPar(c)),
        j: dateCourte(c.partie.jour),
        record: avant.length > 0 && s < Math.min(...avant),
        res: [...(bons.length ? bons : [nb(n((d) => d === 0), "par")]), putts != null && nb(putts, "putt")].filter(Boolean).join(", "),
        duel: mien == null ? "" : s < mien ? cp(mien - s) + " de mieux que vous" : s > mien ? "Vous l'avez battu de " + cp(s - mien) : "À égalité avec vous",
        fg: mien != null && s < mien ? RED : G,
      };
    })
    .sort((a, b) => a.s - b.s || J[a.id].k - J[b.id].k);
  const T = SAISON,
    ord = eq.filter((i) => T[i].val != null).sort((a, b) => T[a].val - T[b].val),
    v = T[moi].val,
    ecartAvec = (i) => cp(arrondi(Math.abs(T[i].val - v))),
    devant = v == null ? null : ord.filter((i) => T[i].val < v).pop(),
    derriere = v == null ? null : ord.find((i) => i !== moi && T[i].val >= v),
    cible = devant ?? derriere;
  const defi =
    cible == null
      ? {
          ...vis(moi),
          t: v == null ? "Entrez au classement" : "Vous êtes en tête",
          d: v == null ? "Il faut 2 parties de 18 trous complètes pour être classé." : "Personne d'autre n'est encore classé.",
          b: "Démarrer une partie",
        }
      : {
          ...vis(cible),
          id: cible,
          t: devant ? "Allez chercher " + J[cible].n : "Vous êtes en tête",
          d: devant
            ? "Il a " + ecartAvec(cible) + " d'avance sur vous au classement. Vous êtes " + rg(rang(T, moi)) + ", il est " + rg(rang(T, cible)) + "."
            : T[cible].val === v
              ? J[cible].n + " est à égalité avec vous."
              : J[cible].n + " vous suit à " + ecartAvec(cible) + ".",
          b: "Jouer contre " + J[cible].n,
        };
  return {
    defi,
    parties,
    compare: (mien == null ? "Finissez une partie de 18 trous pour vous comparer." : "Comparée à la vôtre : " + nb(mien, "coup") + ".") + " Touchez un joueur pour voir sa carte.",
    rang: [...ord, ...eq.filter((i) => T[i].val == null)].map((i) => ({
      ...vis(i),
      n: i === moi ? "Vous" : J[i].n,
      rk: T[i].val == null ? "–" : rang(T, i),
      sc: T[i].val == null ? "–" : sg(T[i].val),
      d: T[i].avg == null ? "" : "moy. " + f1(T[i].avg),
      sub: T[i].val == null ? (J[i].full.length ? "1 partie complète" : "Pas encore classé") : tend(i)[1],
      bg: i === moi ? L : "transparent",
    })),
  };
};
const IC = {
  club: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.2a3.5 3.5 0 010 6.6M18.5 14.5c2 .8 3 2.7 3 5.5",
  accueil: "M3 11l9-7 9 7v9H3zM9 20v-6h6v6",
  stats: "M5 20V11M12 20V4M19 20v-6",
  fiche: "M12 12a4 4 0 100-8 4 4 0 000 8M4 21c0-4 4-6 8-6s8 2 8 6",
  parties: "M7 21V3l10 4-10 4M4 21h9",
  saisie: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4",
  carte: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
};
const NOMS = { "-3": "Albatros", "-2": "Eagle", "-1": "Birdie", 0: "Par", 1: "Bogey", 2: "Double bogey" };

export { G, L, M, Y, INK, MUT, f1, pc, sg, rg, moy, et, tot, estGir, bunkerOk, girOk, propre, ST, LONG, vals, pos, best, worst };
export { rang, vis, ecart, tend, table, fiche, bilan, direct, leClub, IC, NOMS, calculer, equipe, ecartPar, dateLongue, moisCourt };
