/* L'application : ce que chaque bouton fait et ce que chaque écran affiche */
class Component extends DCLogic {
  state = {
    role: "admin",
    mail: null,
    pw: "exemple1",
    per: "saison",
    st: "gir",
    jour: 3,
    qui: null,
    sens: 1,
    cherche: "",
  };
  zone = (e) => {
    this.z = e;
  };
  aller(e, x = {}) {
    this.setState({ ecran: e, ...x });
    setTimeout(() => {
      if (this.z) this.z.scrollTop = 0;
    }, 0);
  }
  renderVals() {
    const ini = this.props.ecran,
      ex = ["saisie", "carte"].includes(ini) ? 6 : ini === "fin" ? 18 : 0;
    const S = {
        nt: 18,
        partie: ex === 6 || ini === "depart" ? "cours" : ex === 18 ? "finie" : "aucune",
        adv: ex || ini === "nouvelle" || ini === "depart" ? [1, 2] : [],
        trou: ex === 6 ? 4 : 0,
        live: J[0].c[3].map((h, i) => (i < ex ? h : VIDE()[i])),
        ...this.state,
      },
      e = S.ecran ?? ini ?? "connexion",
      role = this.props.directeur === false ? "joueur" : S.role,
      adm = !["joueur", "nouvelle", "depart", "saisie", "carte", "fin"].includes(e),
      set = (x) => this.setState(x);
    const on = (b, o = "#fff") => ({ on: b, bg: b ? G : o, fg: b ? "#fff" : INK });
    const foc = S.foc ?? (this.props.joueur != null ? +this.props.joueur : 9),
      voirJ = (i) => () => this.aller("fiche", { foc: i });
    const T = S.per === "saison" ? SAISON : DERN,
      ord = J.map((j) => j.k).sort((a, b) => T[a].avg - T[b].avg);
    const why = (i, z) => {
      const x = ecart(T, i),
        y = z ? x[0] : x[x.length - 1],
        s = y.s;
      return LONG[s[0]] + " : " + s[2](T[i][s[0]]) + " (équipe " + s[2](moy(vals(T, s[0]))) + ")";
    };
    const carteDe = (i, z) => ({ ...vis(i), sc: f1(T[i].avg), d: sg(T[i].avg - 72), why: why(i, z), go: voirJ(i) });
    const s = ST.find((x) => x[0] === S.st),
      Q = SAISON,
      bv = best(Q, s),
      wv = worst(Q, s),
      m = moy(vals(Q, s[0]));
    const tri = J.map((j) => j.k).sort((a, b) => (s[3] ? Q[b][s[0]] - Q[a][s[0]] : Q[a][s[0]] - Q[b][s[0]]));
    const noms = (v) => et(tri.filter((i) => Q[i][s[0]] === v).map((i) => J[i].n));
    const gr = GR[S.jour],
      qui = S.qui ?? [...gr.flat()].sort((a, b) => tot(J[a].c[S.jour]) - tot(J[b].c[S.jour]))[0];
    const nt = S.nt,
      parT = FB.slice(0, nt).reduce((a, b) => a + b, 0),
      c = S.live,
      h = c[S.trou],
      P = FB[S.trou],
      edit = (x) => set({ confirme: false, live: c.map((y, i) => (i === S.trou ? propre({ ...y, ...x }, P) : y)) }),
      gir = estGir(h, P),
      bOk = bunkerOk(h, P),
      att = h.s && h.p != null ? h.s - h.p : null,
      cps = (x) => x + (x > 1 ? " coups" : " coup");
    const btn = (l, b, go, o = {}) => ({
      l,
      go,
      off: !!o.off,
      fs: o.fs || "19px",
      bg: b ? G : o.off ? "#EEF1EA" : "#fff",
      fg: b ? "#fff" : o.off ? "#6B7A70" : INK,
      on: b,
      bd: b ? G : o.par ? M : "#CBD6C6",
    });
    const faits = c.filter((x) => x.s),
      n = faits.length,
      ld = c.reduce((a, x, i) => a + (x.s ? x.s - FB[i] : 0), 0),
      dn = h.s ? h.s - P : null;
    const go = (k) => () => set({ trou: k });
    const bil = e === "fin" ? bilan(c, S.adv, nt) : null,
      advN = et(S.adv.map((i) => J[i].n)),
      pret = S.adv.length === 2;
    const demarrer = () => this.aller("nouvelle", { adv: [], cherche: "" }),
      fini = () => {
        this.props.finPartie?.(exportPartie(c, S.adv, nt));
        this.aller("fin", { partie: "finie", confirme: false });
      };
    const norm = (x) =>
        x
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .trim(),
      club = J.slice(1).filter((j) => norm(j.n).includes(norm(S.cherche)));
    const tabs = adm
      ? [
          ["accueil", "Accueil"],
          ["stats", "Stats"],
          ["fiche", "Joueurs"],
          ["parties", "Parties"],
        ]
      : [
          ["joueur", "Accueil"],
          ["saisie", "Saisir"],
          ["carte", "Ma carte"],
        ];
    const act = e === "nouvelle" || e === "fin" ? "joueur" : e;
    const mail = S.mail ?? (role === "admin" ? "directeur@exemple.fr" : "gerard@exemple.fr");
    return {
      haut: +(this.props.haut ?? 844),
      zone: this.zone,
      is: {
        connexion: e === "connexion",
        app: e !== "connexion" && e !== "depart",
        [(S.partie !== "cours" && (e === "saisie" || e === "carte")) || (e === "fin" && !bil) ? "vide" : e]: true,
      },
      titre: {
        accueil: "Équipe seniors",
        stats: "Statistiques",
        fiche: "Joueurs",
        parties: "Parties",
        joueur: "Bonjour Gérard",
        nouvelle: "Nouvelle partie",
        fin: "Partie terminée",
        saisie: "Ma partie",
        carte: "Ma carte",
      }[e],
      sous: {
        accueil: "10 joueurs, 4 parties en décembre",
        stats: "Qui est fort, et où",
        fiche: "La fiche de chacun",
        parties: "Golf de Fontainebleau, par 72",
        joueur: "Équipe seniors",
        nouvelle: "Choisissez vos adversaires",
        fin: "Golf de Fontainebleau",
        saisie: S.partie === "cours" ? "Avec " + advN : "Départ jaune, par 72",
        carte: "Golf de Fontainebleau, par " + parT,
      }[e],
      menu: tabs.map(([k, l]) => ({
        l,
        ic: IC[k === "joueur" ? "accueil" : k],
        cur: k === act ? "page" : undefined,
        fg: k === act ? G : MUT,
        bg: k === act ? L : "transparent",
        go: () => this.aller(k),
      })),
      quitter: () => this.aller("connexion", { msg: "" }),
      deuxRoles: this.props.directeur !== false,
      roles: [
        ["admin", "Directeur"],
        ["joueur", "Joueur"],
      ].map(([k, l]) => ({ l, ...on(role === k, "transparent"), go: () => set({ role: k, mail: null, msg: "" }) })),
      mail,
      setMail: (x) => set({ mail: x.target.value }),
      pw: S.pw,
      setPw: (x) => set({ pw: x.target.value }),
      pwType: S.voir ? "text" : "password",
      voir: () => set({ voir: !S.voir }),
      voirL: S.voir ? "Masquer" : "Afficher",
      msg: S.msg || "",
      oubli: () => set({ msg: "Un lien de réinitialisation serait envoyé à " + (mail || "votre adresse") + "." }),
      entrer: () =>
        !/.+@.+/.test(mail)
          ? set({ msg: "Vérifiez votre adresse e-mail." })
          : !S.pw
            ? set({ msg: "Entrez votre mot de passe." })
            : this.aller(role === "admin" ? "accueil" : "joueur", { msg: "" }),
      periodes: [
        ["saison", "Saison"],
        ["dern", "Dernière partie"],
      ].map(([k, l]) => ({ l, ...on(S.per === k, "transparent"), go: () => set({ per: k }) })),
      best: carteDe(ord[0], 1),
      worst: carteDe(ord[9], 0),
      eq: {
        avg: f1(moy(vals(T, "avg"))),
        d: sg(moy(vals(T, "avg")) - 72),
        gir: pc(moy(vals(T, "gir"))),
        putt: f1(moy(vals(T, "putt"))),
      },
      tri: () => set({ sens: -S.sens }),
      triL: S.sens > 0 ? "Voir les derniers" : "Voir les premiers",
      rang: (S.sens > 0 ? ord : [...ord].reverse()).map((i) => ({
        ...vis(i),
        rk: rang(T, i),
        sc: f1(T[i].avg),
        d: sg(T[i].avg - 72),
        sub: S.per === "saison" ? tend(i)[1] : "Moyenne " + f1(SAISON[i].avg),
        go: voirJ(i),
      })),
      choix: ST.map((x) => ({ l: x[1], ...on(x[0] === S.st), go: () => set({ st: x[0] }) })),
      st: { t: noms(bv) + " en tête, " + noms(wv) + " en dernier", def: s[4], m: s[2](m) },
      lignes: tri.map((i) => {
        const v = Q[i][s[0]];
        return {
          n: J[i].n,
          v: s[2](v),
          p: pos(Q, s, v),
          mp: pos(Q, s, m),
          ball: v === wv ? "#D8392B" : "#fff",
          rim: v === wv ? "#8E1F16" : G,
          w: v === bv || v === wv ? 700 : 400,
          go: voirJ(i),
        };
      }),
      tab: [...J]
        .map((j) => j.k)
        .sort((a, b) => Q[a].avg - Q[b].avg)
        .map((i) => ({
          n: J[i].n,
          c: ST.map((x) => {
            const v = Q[i][x[0]],
              b = v === best(Q, x),
              w = v === worst(Q, x);
            return { v: x[2](v), bg: b ? "#C3DD8B" : w ? "#F9CFC8" : "transparent", w: b || w ? 700 : 400 };
          }),
        })),
      joueurs: J.map((j) => ({
        ...vis(j.k),
        on: j.k === foc,
        ring: j.k === foc ? G : "transparent",
        w: j.k === foc ? 700 : 400,
        go: () => set({ foc: j.k }),
      })),
      f: fiche(foc),
      dates: JOURS.map((l, k) => ({ l, ...on(k === S.jour), go: () => set({ jour: k, qui: null }) })),
      groupes: gr.map((g) => {
        const l = [...g].sort((a, b) => tot(J[a].c[S.jour]) - tot(J[b].c[S.jour])),
          z = tot(J[l[0]].c[S.jour]),
          w = l.filter((i) => tot(J[i].c[S.jour]) === z);
        return {
          t: et(w.map((i) => J[i].n)) + (w.length > 1 ? " à égalité" : " gagne"),
          m: l.map((i) => {
            const x = tot(J[i].c[S.jour]);
            return {
              ...vis(i),
              sc: x,
              d: sg(x - 72),
              on: i === qui,
              bg: i === qui ? L : "transparent",
              w: x === z ? 700 : 400,
              go: () => set({ qui: i }),
            };
          }),
        };
      }),
      carte: { n: J[qui].n, q: table(J[qui].c[S.jour]) },
      moi: fiche(0),
      demarrer,
      versAccueil: () => this.aller("joueur"),
      voirFin: () => this.aller("fin"),
      dep:
        S.partie === "cours"
          ? {
              t: "Partie en cours",
              d: "Avec " + advN + ", " + n + (n > 1 ? " trous joués" : " trou joué") + " sur " + nt + ".",
              b: "Reprendre la partie",
              go: () => this.aller("saisie"),
            }
          : {
              t: "Prêt à jouer ?",
              d: "Choisissez deux adversaires du club et c'est parti.",
              b: "Démarrer une partie",
              go: demarrer,
              fini: S.partie === "finie",
            },
      places: [0, 1, 2].map((k) => {
        const i = k ? S.adv[k - 1] : 0;
        return i == null
          ? { n: "À choisir", i: "+", ab: "#3F7F3C", af: "#fff", bg: "transparent", st: "dashed", bd: "#9FB0A3" }
          : { ...vis(i), n: k ? J[i].n : "Vous", bg: L, st: "solid", bd: L };
      }),
      cherche: S.cherche,
      setCherche: (x) => set({ cherche: x.target.value }),
      personne: !club.length,
      club: club.map((j) => {
        const o = S.adv.includes(j.k),
          off = !o && pret;
        return {
          ...vis(j.k),
          sub: "Score moyen " + f1(SAISON[j.k].avg),
          on: o,
          off,
          b: o ? "Retirer" : "Ajouter",
          bg: o ? G : off ? "#EEF1EA" : L,
          fg: o ? "#fff" : off ? "#5F6E64" : G,
          go: () => set({ adv: o ? S.adv.filter((z) => z !== j.k) : [...S.adv, j.k] }),
        };
      }),
      advMsg: pret
        ? "Vous jouez contre " + advN + "."
        : S.adv.length
          ? "Encore un adversaire à choisir."
          : "Choisissez deux adversaires pour commencer.",
      pasPret: !pret,
      goBg: pret ? G : "#DDE3D8",
      goFg: pret ? "#fff" : "#5F6E64",
      trous: [9, 18].map((k) => btn(k + " trous", nt === k, () => set({ nt: k }), { fs: "17px" })),
      formatPartie: nt + " trous, par " + parT,
      commencer: () => this.aller("depart", { partie: "cours", live: VIDE(), trou: 0, confirme: false, vol: false }),
      depart: {
        adv: advN,
        js: [S.adv[0], 0, S.adv[1]]
          .filter((i) => i != null)
          .map((i, k) => ({
            ...vis(i),
            n: i ? J[i].n : "Vous",
            m: "moy. " + f1(SAISON[i].avg),
            t: i ? 78 : 96,
            cl: "pose p" + k,
          })),
        op: S.vol ? 1 : 0,
        vol: S.vol ? "vol 1.1s cubic-bezier(.3,.6,.5,1) both" : "none",
        changer: () => this.aller("nouvelle", { partie: "aucune", vol: false }),
        go: () => {
          if (S.vol) return;
          const f = () => this.aller("saisie", { vol: false });
          if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) return f();
          set({ vol: true });
          setTimeout(f, 1200);
        },
      },
      advTrou: S.adv.map((i) => ({ ...vis(i), s: h.s ? J[i].c[2][S.trou].s + " coups" : "En attente" })),
      pasFin: n > 0 && !S.confirme && S.trou < nt - 1,
      annuler: () => set({ confirme: false }),
      finirVrai: fini,
      finir: () => (n === nt ? fini() : n ? set({ confirme: true }) : this.aller("saisie")),
      fin: bil || {},
      versSaisie: () => this.aller("saisie"),
      trou: {
        k: S.trou + 1,
        par: P,
        m: MT[S.trou],
        fw: P > 3,
        first: S.trou === 0,
        nom: !h.s ? "À remplir" : h.s === 1 ? "Trou en un" : h.s + " coups : " + (NOMS[dn] || "+" + dn),
      },
      coups: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) =>
        btn(k, h.s === k, () => edit({ s: h.s === k ? null : k }), { par: k === P }),
      ),
      putts: [0, 1, 2, 3, 4].map((k) =>
        btn(k, h.p === k, () => edit({ p: h.p === k ? null : k }), {
          off:
            !h.s ||
            k >= h.s ||
            (h.p == null && h.s > P - 2 && ((h.g === true && h.s - k > P - 2) || (h.g === false && h.s - k <= P - 2))),
        }),
      ),
      fair: [
        [1, "Touché"],
        [0, "Manqué"],
      ].map(([k, l]) => btn(l, h.f === k, () => edit({ f: k }), { fs: "16px" })),
      gir: [
        [true, "Oui"],
        [false, "Non"],
      ].map(([k, l]) =>
        btn(l, gir === k, () => h.p == null && h.s > P - 2 && edit({ g: h.g === k ? null : k }), {
          fs: "16px",
          off: gir !== k && (!h.s || (k ? !girOk(h, P) : h.p != null || h.s <= P - 2)),
        }),
      ),
      aide: {
        gir: !h.s
          ? "Sur ce par " + P + ", le green se touche en " + cps(P - 2) + (P > 3 ? " ou moins." : ".")
          : att != null
            ? gir
              ? "Oui : green touché en " + cps(att) + " sur ce par " + P + "."
              : "Non : green touché en " + cps(att) + ", il en fallait " + (P - 2) + (P > 3 ? " au maximum." : ".")
            : h.s <= P - 2
              ? "Oui : le trou est fini en " + cps(h.s) + "."
              : h.b && P < 5
                ? "Impossible après un bunker de green sur ce par " + P + "."
                : "Green touché en " +
                  cps(P - 2) +
                  (P > 3 ? " ou moins" : "") +
                  " ? Vos putts donnent aussi la réponse.",
        sable: !h.s
          ? ""
          : !bOk
            ? gir
              ? "Pas de bunker : le green est touché en régulation."
              : "Pas de bunker possible en " + cps(h.s) + "."
            : gir
              ? "Possible sur un par 5 : bunker au 2e coup, green au 3e."
              : h.p > 1
                ? "« Sauvé » demande un seul putt au maximum."
                : "",
      },
      sable: [
        [0, "Non"],
        [1, "Sauvé"],
        [2, "Raté"],
      ].map(([k, l]) =>
        btn(l, (h.b || 0) === k, () => edit({ b: k }), { fs: "16px", off: (k > 0 && !bOk) || (k === 1 && h.p > 1) }),
      ),
      prec: go(Math.max(0, S.trou - 1)),
      suiv: () =>
        S.trou < nt - 1
          ? (set({ trou: S.trou + 1 }), this.z && (this.z.scrollTop = 0))
          : n === nt
            ? fini()
            : n && set({ confirme: true }),
      suivL: S.trou < nt - 1 ? "Trou suivant" : "Finir la partie",
      bande: c
        .slice(0, nt)
        .map((x, i) => ({
          k: i + 1,
          s: x.s || "·",
          al: "Trou " + (i + 1) + (x.s ? ", " + x.s + " coups" : ", à remplir"),
          bg: x.s ? L : "#fff",
          bd: i === S.trou ? G : "transparent",
          go: go(i),
        })),
      live: {
        tot: tot(c),
        d: n ? sg(ld) : "–",
        n,
        nt,
        q: table(c).slice(0, nt / 9),
        reste:
          nt - n === 1
            ? "Il reste 1 trou à remplir. Le résultat portera sur les " + (nt - 1) + " trous joués."
            : "Il reste " +
              (nt - n) +
              " trous à remplir. Le résultat portera sur " +
              (n > 1 ? "les " + n + " trous joués." : "le trou joué."),
        confirme: !!S.confirme && n < nt,
        suite: n < nt && !S.confirme,
      },
    };
  }
}
