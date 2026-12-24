/* Calculs : stats, green en régulation, bunker, résumé de partie */
const G = "#1D5430",
  M = "#37793F",
  L = "#DDEBB6",
  Y = "#FBE3A0",
  INK = "#14261A",
  MUT = "#52645A",
  RED = "#B92C21";
const lire = (c) =>
  FB.map((_, i) => {
    const x = c.slice(i * 4, i * 4 + 4);
    return { s: +x[0], p: +x[1], f: x[2] === "-" ? null : +x[2], b: +x[3] };
  });
const J = DATA.map((d, i) => ({ n: d.n, k: i, c: d.c.map(lire) }));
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
    u = 0,
    ua = 0,
    b = 0,
    ba = 0;
  const dist = [0, 0, 0, 0],
    by = { 3: [0, 0], 4: [0, 0], 5: [0, 0] };
  for (const c of cs)
    c.forEach((h, i) => {
      if (!h.s) return;
      const P = FB[i],
        d = h.s - P;
      pt += h.p || 0;
      dist[d < 0 ? 0 : d < 2 ? d + 1 : 3]++;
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
  const q = (a, z) => (z ? a / z : null);
  return {
    avg: moy(cs.map(tot)),
    fw: q(fw, fa),
    gir: q(g, n),
    putt: pt / cs.length,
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
  ["ud", "Up & down", pc, 1, "Green manqué, mais par ou mieux quand même."],
  ["ss", "Bunkers", pc, 1, "Sortie de bunker suivie d'un seul putt au maximum."],
];
const LONG = {
  avg: "Score moyen",
  fw: "Fairways touchés",
  gir: "Greens touchés",
  putt: "Putts par partie",
  ud: "Up & down réussis",
  ss: "Bunkers sauvés",
};
const SAISON = J.map((j) => stats(j.c)),
  DERN = J.map((j) => stats([j.c[3]]));
const vals = (T, k) => T.map((t) => t[k]).filter((v) => v != null);
const pos = (T, s, v) => {
  const a = vals(T, s[0]),
    lo = Math.min(...a),
    hi = Math.max(...a),
    r = hi > lo ? (v - lo) / (hi - lo) : 0.5;
  return 6 + 70 * (s[3] ? r : 1 - r);
};
const best = (T, s) => (s[3] ? Math.max : Math.min)(...vals(T, s[0])),
  worst = (T, s) => (s[3] ? Math.min : Math.max)(...vals(T, s[0]));
const rang = (T, i) => 1 + T.filter((t) => t.avg < T[i].avg).length;
const vis = (i) => ({
  n: J[i].n,
  i: J[i].n === "Jean-Claude" ? "JC" : J[i].n.slice(0, 2),
  ab: PAL[i % 5][0],
  af: PAL[i % 5][1],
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
  const t = J[i].c.map(tot),
    d = t[3] - moy(t.slice(0, 3));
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
      par: FB.slice(a, z).reduce((x, y) => x + y, 0),
      s: tot(l) || "–",
      p: l.some((h) => h.p != null) ? l.reduce((x, h) => x + (h.p || 0), 0) : "–",
      h: l.map((h, i) => {
        const P = FB[a + i],
          d = h.s - P;
        return {
          k: a + i + 1,
          par: P,
          s: h.s || "·",
          p: h.p ?? "·",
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
const fiche = (i) => {
  const T = SAISON,
    t = T[i],
    e = ecart(T, i),
    [d, w] = tend(i),
    tt = J[i].c.map(tot),
    dm = Math.max(...t.dist),
    nm = (l) => l.map((x) => LONG[x.s[0]].toLowerCase()).join(", "),
    cap = (x) => x[0].toUpperCase() + x.slice(1);
  const good = e.filter((x) => x.z > 0.3).slice(0, 2),
    weak = e
      .filter((x) => x.z < -0.3)
      .slice(-2)
      .reverse();
  return {
    ...vis(i),
    rk: rg(rang(T, i)),
    sc: f1(t.avg),
    d: sg(t.avg - 72),
    putt: f1(t.putt),
    min: Math.min(...tt),
    last: tt[3],
    lastD: sg(tt[3] - 72),
    tr:
      w === "Stable"
        ? "Stable sur sa dernière partie"
        : w + " : " + f1(Math.abs(d)) + " coups de " + (d < 0 ? "moins" : "plus") + " que d'habitude",
    good: good.length ? cap(nm(good)) : "Aucun point fort marqué",
    weak: weak.length ? cap(nm(weak)) : "Rien de marqué, niveau de l'équipe",
    bars: tt.map((v, k) => ({
      v,
      d: sg(v - 72),
      j: JOURS[k] + " déc.",
      h: Math.max(3, (v - 72) * 4.6),
      bg: k === 3 ? G : "#A9CF72",
    })),
    vs: ST.map((s) => {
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
    by: [3, 4, 5].map((p) => ({ l: "Par " + p, v: f1(t.by[p][1] / t.by[p][0]) })),
  };
};
const VIDE = () => FB.map(() => ({ s: null, p: null, f: null, b: 0 }));
const COL = ["#1D5430", "#D9771E", "#2B78B8"];
/* Fin de partie : tout est calculé à partir des trois cartes, sur les trous joués */
const bilan = (live, adv, nt) => {
  const ids = [0, ...adv],
    cs = ids.map((i, k) => (k ? J[i].c[2].map((h, t) => (live[t].s ? h : {})) : live)),
    jo = FB.map((_, t) => t).filter((t) => live[t].s),
    n = jo.length;
  if (!n || adv.length < 2) return null;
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
    win = [0, 1, 2].filter((k) => T[k] === min),
    ord = [0, 1, 2].sort((a, b) => T[a] - T[b]),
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
    win.length === 3
      ? "Égalité parfaite"
      : win.length === 2
        ? win[0] === 0
          ? "Vous et " + nom(win[1]) + " à égalité"
          : nom(win[0]) + " et " + nom(win[1]) + " à égalité"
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
          et([1, 2].filter((k) => T[ord[k]] === T[ord[1]]).map((k) => (ord[k] ? nom(ord[k]) : "vous"))) +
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
  r.push({ l: "Trous gagnés seul", v: [0, 1, 2].map((k) => nom(k) + " " + W[k]).join(", ") + "." });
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
  const pu = S1.map((s) => s.putt);
  if (live.every((h) => !h.s || h.p != null))
    r.push({ l: "Au putting", v: [0, 1, 2].map((k) => nom(k) + " " + pu[k]).join(", ") + "." });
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
    col: COL[k],
    path:
      n > 1
        ? "M" + cum[k].map((v, m) => x(m).toFixed(1) + " " + (y(v) + (k - 1) * 1.5).toFixed(1)).join("L")
        : "M100 " + y(cum[k][0]) + "L190 " + y(cum[k][0]),
  }));
  return {
    titre,
    sous: (n === nt ? nt + " trous" : n + (n > 1 ? " trous joués" : " trou joué")) + ", par " + par,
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
        l: cs.map((c, k) => ({
          n: nom(k),
          t: tot(c.slice(a, z)) || "–",
          c: c.slice(a, z).map((h, i) => {
            const g = h.s && gagne(a + i) === k;
            return { s: h.s || "·", bg: g ? "#C3DD8B" : "transparent", w: g ? 700 : 400 };
          }),
        })),
      })),
    stats: [
      lig("Coups", T, id, 0),
      lig("Trous gagnés", W, id, 1),
      lig(
        "Putts",
        S1.map((s, k) => (k || live.some((h) => h.p != null) ? s.putt : null)),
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
        "Up & down",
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
/* La partie finie, prête à envoyer : une carte par joueur, trou par trou (null = non rempli) */
const exportPartie = (live, adv, nt) => ({
  date: new Date().toISOString(),
  parcours: "Golf de Fontainebleau",
  trous: nt,
  joueurs: [0, ...adv].map((i, k) => {
    const c = (k ? J[i].c[2].map((h, t) => (live[t].s ? h : VIDE()[t])) : live).slice(0, nt),
      j = c.filter((h) => h.s);
    return {
      nom: J[i].n,
      trousJoues: j.length,
      score: tot(c),
      ecartAuPar: c.reduce((a, h, t) => a + (h.s ? h.s - FB[t] : 0), 0),
      carte: c.map((h, t) => ({
        trou: t + 1,
        par: FB[t],
        coups: h.s,
        fairway: h.f == null ? null : !!h.f,
        greenEnRegulation: estGir(h, FB[t]),
        putts: h.p,
        bunker: h.s ? ["non", "sauve", "rate"][h.b || 0] : null,
      })),
    };
  }),
});
const IC = {
  accueil: "M3 11l9-7 9 7v9H3zM9 20v-6h6v6",
  stats: "M5 20V11M12 20V4M19 20v-6",
  fiche: "M12 12a4 4 0 100-8 4 4 0 000 8M4 21c0-4 4-6 8-6s8 2 8 6",
  parties: "M7 21V3l10 4-10 4M4 21h9",
  saisie: "M4 20l1-5L16 4l4 4L9 19zM13 7l4 4",
  carte: "M5 3h14v18H5zM9 8h6M9 12h6M9 16h3",
};
const NOMS = { "-3": "Albatros", "-2": "Eagle", "-1": "Birdie", 0: "Par", 1: "Bogey", 2: "Double bogey" };
