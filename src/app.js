/* L'application : ce que chaque bouton fait et ce que chaque écran affiche */
import { DCLogic } from "./moteur.js";
import { FB, MT } from "./parcours.js";
import { configure, entrer, oublie, recuperation, changerMotDePasse, lienPerdu, sortir } from "./base.js";
import * as R from "./donnees.js";
import {
  J, SAISON, DERN, G, L, M, INK, MUT, f1, pc, sg, et, moy, tot, estGir, bunkerOk, girOk, propre, ST, LONG,
  vals, pos, best, worst, rang, vis, ecart, tend, table, fiche, bilan, direct, leClub, IC, NOMS, equipe, ecartPar, dateLongue, moisCourt,
} from "./regles.js";

const { D } = R;
/* Entrée libre : sans e-mail ni mot de passe, on entre avec les données fictives.
   Mettre false le jour où la connexion doit devenir obligatoire. */
const ENTREE_LIBRE = true;
const JOUEUR = ["joueur", "nouvelle", "depart", "saisie", "carte", "fin", "club"];
const lireRole = () => {
  try {
    return localStorage.getItem("golf.role");
  } catch {
    return null;
  }
};
export class Component extends DCLogic {
  state = {
    ecran: "connexion",
    role: lireRole() || "joueur",
    mail: "",
    pw: "",
    pw2: "",
    mdp: null,
    per: "saison",
    st: "gir",
    sens: 1,
    cherche: "",
    adv: [],
    nt: 18,
    msg: "",
  };
  /* Au lancement : si ce téléphone est déjà connecté, on entre directement */
  async demarrer() {
    this.setState({ occupe: configure });
    if (!configure)
      return this.setState({ msg: "Supabase n'est pas relié : voir LISEZMOI.md." });
    const perdu = "Ce lien n'est plus valable. Touchez « Mot de passe oublié ? » pour en recevoir un nouveau.",
      recup = await recuperation();
    if (recup) return this.setState({ occupe: false, mdp: "choisir" });
    if (recup === false) return this.setState({ occupe: false, msg: perdu });
    const r = await R.ouvrir(true);
    this.entrerSi(r);
    if (lienPerdu && r === "connexion") this.setState({ msg: perdu });
  }
  /* Mot de passe oublié : l'e-mail part, puis son lien rouvre l'app sur « Nouveau mot de passe » */
  async oubli() {
    const { mail, occupe } = this.state;
    if (occupe) return;
    if (!configure) return this.setState({ msg: "Supabase n'est pas relié : voir LISEZMOI.md." });
    if (!/.+@.+/.test(mail)) return this.setState({ msg: "Écrivez d'abord votre adresse e-mail, puis touchez « Mot de passe oublié ? »." });
    this.setState({ occupe: true, msg: "" });
    const erreur = await oublie(mail);
    this.setState({
      occupe: false,
      bien: !erreur,
      msg: erreur ?? "Si cette adresse a un compte, un e-mail vient de partir. Ouvrez son lien pour choisir un nouveau mot de passe. Regardez aussi dans les indésirables.",
    });
  }
  async changer() {
    const { pw, pw2, occupe } = this.state;
    if (occupe) return;
    if (pw.length < 8) return this.setState({ msg: "Il faut au moins 8 caractères." });
    if (pw !== pw2) return this.setState({ msg: "Les deux mots de passe ne sont pas pareils." });
    this.setState({ occupe: true, msg: "" });
    const erreur = await changerMotDePasse(pw);
    this.setState(erreur ? { occupe: false, msg: erreur } : { occupe: false, mdp: "fait", pw: "", pw2: "" });
  }
  async apresMdp() {
    this.setState({ occupe: true });
    const r = await R.ouvrir();
    this.setState({ mdp: null });
    this.entrerSi(r);
  }
  async annulerMdp() {
    await sortir();
    this.setState({ mdp: null, pw: "", pw2: "", msg: "" });
  }
  entrerSi(r) {
    if (r === "ok") {
      const role = this.state.role === "admin" && this.directeur() ? "admin" : "joueur";
      return this.aller(role === "admin" ? "accueil" : "joueur", { pw: "", msg: "", occupe: false, role });
    }
    this.setState({
      occupe: false,
      msg:
        r === "inconnu"
          ? "Ce compte n'est relié à aucun joueur de l'équipe. Prévenez le capitaine."
          : r === "reseau"
            ? "Pas de réponse de Supabase. Vérifiez le réseau puis réessayez."
            : "",
    });
  }
  directeur() {
    return D.demo || D.joueurs.find((j) => j.id === D.moi)?.role === "directeur";
  }
  entrerLibre() {
    R.voirExemple(this.state.role === "admin");
    this.aller(this.state.role === "admin" ? "accueil" : "joueur", { pw: "", msg: "" });
  }
  async connexion() {
    const { mail, pw, role, occupe } = this.state;
    if (occupe) return;
    this.setState({ bien: false });
    if (ENTREE_LIBRE && !(mail.trim() && pw)) return this.entrerLibre();
    if (!configure) return this.setState({ msg: "Supabase n'est pas relié : voir LISEZMOI.md." });
    if (!/.+@.+/.test(mail)) return this.setState({ msg: "Vérifiez votre adresse e-mail." });
    if (!pw) return this.setState({ msg: "Entrez votre mot de passe." });
    this.setState({ occupe: true, msg: "" });
    const erreur = await entrer(mail, pw);
    if (erreur) return this.setState({ occupe: false, msg: erreur });
    try {
      localStorage.setItem("golf.role", role);
    } catch {}
    this.entrerSi(await R.ouvrir());
  }
  async sortir() {
    if (!R.toutEnvoye() && !this.state.sortie)
      return this.setState({ sortie: true });
    this.aller("connexion", { msg: "", pw: "", sortie: false, adv: [], foc: null, qui: null, jour: null, trou: null, finId: null, vueClub: null, ouvert: null, suivi: null, vu: null });
    await R.quitter();
  }
  /* Après chaque changement des données : la session a-t-elle expiré ? */
  verifier() {
    if (D.expiree && this.state.ecran !== "connexion")
      this.setState({ ecran: "connexion", occupe: false, msg: "Reconnectez-vous. Vos scores sont gardés sur ce téléphone." });
  }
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
    const S = this.state,
      e = S.ecran,
      role = S.role,
      moi = D.moi,
      adm = !JOUEUR.includes(e),
      set = (x) => this.setState(x),
      eq = equipe(),
      ou = (v, g) => (v == null ? "–" : g(v));
    if (e === "connexion" || !J[moi]) return this.ecranConnexion(S);
    const on = (b, o = "#fff") => ({ on: b, bg: b ? G : o, fg: b ? "#fff" : INK });
    const foc = J[S.foc] ? S.foc : (eq[0] ?? moi),
      voirJ = (i) => () => this.aller("fiche", { foc: i });
    const saison = S.per === "saison",
      T = saison ? SAISON : DERN,
      ord = eq.filter((i) => T[i].val != null).sort((a, b) => T[a].val - T[b].val),
      reste = eq.filter((i) => T[i].val == null);
    const why = (i, z) => {
      const x = ecart(T, i),
        y = z ? x[0] : x[x.length - 1];
      if (!y) return "";
      const s = y.s;
      return LONG[s[0]] + " : " + s[2](T[i][s[0]]) + " (équipe " + s[2](moy(vals(T, s[0]))) + ")";
    };
    const gros = (i) => (saison ? sg(T[i].val) : f1(T[i].avg)),
      petit = (i) => (saison ? "moy. " + f1(T[i].avg) : sg(T[i].val)),
      resumeDe = (i, z) => (i == null ? {} : { ...vis(i), sc: gros(i), d: petit(i), why: why(i, z), go: voirJ(i) });
    const s = ST.find((x) => x[0] === S.st),
      Q = SAISON,
      avec = vals(Q, s[0]),
      bv = best(Q, s),
      wv = worst(Q, s),
      m = avec.length ? moy(avec) : null;
    const tri = eq
      .filter((i) => Q[i][s[0]] != null)
      .sort((a, b) => (s[3] ? Q[b][s[0]] - Q[a][s[0]] : Q[a][s[0]] - Q[b][s[0]]));
    const noms = (v) => et(tri.filter((i) => Q[i][s[0]] === v).map((i) => J[i].n));
    /* Parties, jour par jour */
    const toutes = R.parties(),
      jours = [...new Set(toutes.map((p) => p.jour))],
      jour = jours.includes(S.jour) ? S.jour : jours[0],
      gr = toutes.filter((p) => p.jour === jour).map((p) => ({ p, l: p.joueurs.filter((i) => J[i]).map((i) => ({ i, c: R.carteDe(p, i) })) })),
      joue = (x) => x.c.filter((h) => h.s).length,
      qui =
        gr.flatMap((g) => g.l).find((x) => S.qui === x.c.partie.id + x.i) ??
        gr.flatMap((g) => g.l).filter(joue).sort((a, b) => joue(b) - joue(a) || tot(a.c) - tot(b.c))[0];
    /* Ma partie en cours */
    const partie = R.courante(),
      finie = R.derniereFinie();
    const nt = partie?.nb_trous ?? S.nt,
      pars = partie?.pars ?? FB,
      parT = pars.slice(0, nt).reduce((a, b) => a + b, 0),
      c = partie ? R.carteDe(partie, moi) : Object.assign(FB.map(() => ({})), { pars: FB }),
      vide1 = c.slice(0, nt).findIndex((x) => !x.s),
      trou = Math.min(S.trou ?? Math.max(0, vide1), nt - 1),
      h = c[trou],
      P = pars[trou],
      edit = (x) => {
        set({ confirme: false, trou });
        R.enregistrer(partie, c.map((y, i) => (i === trou ? propre({ ...y, ...x }, P) : y)));
      },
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
      ld = c.reduce((a, x, i) => a + (x.s ? x.s - pars[i] : 0), 0),
      dn = h.s ? h.s - P : null;
    const go = (k) => () => set({ trou: k });
    /* Ma carte finie, les autres jouent encore : « Ma carte » reste en direct */
    const apres = e === "carte" && !partie && finie && R.enJeu(finie) ? finie : null,
      resumee = apres ?? D.parties.find((p) => p.id === S.finId) ?? finie,
      surFin = e === "fin" || !!apres;
    const bil = surFin && resumee ? bilan(resumee) : null,
      manque =
        surFin && resumee
          ? resumee.joueurs.filter((i) => i !== moi && J[i] && !R.carteDe(resumee, i).finie && R.carteDe(resumee, i).slice(0, resumee.nb_trous).some((x) => !x.s))
          : [],
      nomsDe = (l) => et(l.map((i) => J[i]?.n ?? "un joueur")) ?? "",
      autres = partie ? partie.joueurs.filter((i) => i !== moi) : [],
      advP = nomsDe(autres),
      choisis = S.adv.filter((i) => J[i]),
      advN = nomsDe(choisis),
      pret = choisis.length === 2;
    const demarrer = () => this.aller("nouvelle", { vu: null, adv: [], cherche: "", nt: 18, suppr: false }),
      fini = () => {
        R.enregistrer(partie, c, true);
        this.aller("fin", { finId: partie.id, confirme: false, trou: null, vu: null });
      };
    const norm = (x) =>
        x
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .trim(),
      club = eq.filter((i) => i !== moi && norm(J[i].n).includes(norm(S.cherche)));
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
          ["club", "Le club"],
        ];
    const act = e === "nouvelle" || e === "fin" ? "joueur" : e;
    /* Le capitaine suit une partie du jour ; celle qu'il a ouverte reste affichée une fois finie */
    const directs = e === "parties" ? toutes.filter((p) => p.id === S.suivi || R.enDirect().includes(p)) : [];
    const suivie = surFin ? resumee : e === "carte" ? partie : (directs.find((p) => p.id === S.suivi) ?? directs[0] ?? null),
      moiVu = e === "parties" ? null : moi,
      vu = suivie?.joueurs.includes(S.vu) && J[S.vu] ? S.vu : (moiVu ?? suivie?.joueurs.find((i) => J[i])),
      dir = suivie && (!surFin || manque.length) ? direct(suivie, moiVu, vu) : null,
      cVu = suivie ? R.carteDe(suivie, vu) : c;
    /* Une partie démarre : invitation pour ses joueurs, à suivre pour le capitaine */
    const invit = R.invitation(),
      dejaJoue = !!partie && n > 0,
      depuis = (p) => J[p.cree_par]?.n ?? "Un joueur",
      avecQui = (p) => nomsDe(p.joueurs.filter((i) => i !== moi && i !== p.cree_par)),
      details = (p) => (avecQui(p) ? "Avec " + avecQui(p) + ", " : "") + p.nb_trous + " trous.",
      accepter = () => {
        const p = R.invitation();
        if (!p) return;
        R.accepter(p);
        this.aller("saisie", { trou: 0, vu: null, confirme: false, adv: [] });
      },
      depart = adm ? R.depart() : null,
      annonce = e === "depart" ? null : invit && !R.estVue(invit) ? invit : depart;
    const notif = !annonce
      ? {}
      : {
          ok: true,
          ...(J[annonce.cree_par] ? vis(annonce.cree_par) : { i: "?", ab: L, af: INK }),
          fermer: () => R.marquerVue(annonce),
          ...(annonce === invit
            ? {
                t: depuis(annonce) + " vous invite à jouer",
                d: dejaJoue ? "Finissez d'abord votre partie en cours." : details(annonce),
                b: dejaJoue ? "Reprendre ma partie" : "Accepter et jouer",
                x: "Plus tard",
                go: dejaJoue ? () => this.aller("saisie", { trou: null }) : accepter,
              }
            : {
                t: depuis(annonce) + " démarre une partie",
                d: details(annonce),
                b: "Voir en direct",
                x: "Fermer",
                go: () => {
                  R.marquerVue(annonce);
                  this.aller("parties", { suivi: annonce.id, vu: null, jour: null, qui: null });
                },
              }),
        };
    /* Le club : mes coéquipiers face à moi */
    const cl = e === "club" ? leClub(moi) : null,
      ouvert = cl && J[S.ouvert]?.full.length ? S.ouvert : null,
      clas = S.vueClub === "classement";
    const vide = (!partie && !apres && (e === "saisie" || e === "carte")) || (e === "fin" && !resumee);
    return {
      note: R.etatEnvoi(),
      sortie: !!S.sortie,
      notif,
      plusieursDirects: directs.length > 1,
      directs: directs.map((p) => ({ l: nomsDe(p.joueurs), ...on(p === suivie), go: () => set({ suivi: p.id, vu: null }) })),
      resterLa: () => set({ sortie: false }),
      zone: this.zone,
      is: {
        connexion: false,
        app: e !== "depart",
        [vide ? "vide" : apres ? "fin" : e]: true,
      },
      titre: {
        accueil: "Équipe seniors",
        stats: "Statistiques",
        fiche: "Joueurs",
        parties: "Parties",
        joueur: "Bonjour " + J[moi].n,
        nouvelle: "Nouvelle partie",
        fin: "Partie terminée",
        saisie: "Ma partie",
        carte: "Ma carte",
        club: "Le club",
      }[e],
      sous: {
        accueil: eq.length + (eq.length > 1 ? " joueurs, " : " joueur, ") + toutes.length + (toutes.length > 1 ? " parties" : " partie"),
        stats: "Qui est fort, et où",
        fiche: "La fiche de chacun",
        parties: "Golf de Fontainebleau",
        joueur: "Équipe seniors",
        nouvelle: "Choisissez vos adversaires",
        fin: "Golf de Fontainebleau",
        saisie: partie ? "Avec " + advP : "Départ jaune, par 72",
        carte: "Golf de Fontainebleau, par " + parT,
        club: "Entre copains, qui fait mieux ?",
      }[e],
      menu: tabs.map(([k, l]) => ({
        l,
        ic: IC[k === "joueur" ? "accueil" : k],
        cur: k === act ? "page" : undefined,
        fg: k === act ? G : MUT,
        bg: k === act ? L : "transparent",
        go: () => this.aller(k),
      })),
      quitter: () => this.sortir(),
      periodes: [
        ["saison", "Saison"],
        ["dern", "Dernière partie"],
      ].map(([k, l]) => ({ l, ...on(S.per === k, "transparent"), go: () => set({ per: k }) })),
      classes: ord.length > 0,
      rienClasse: !ord.length,
      plusieurs: ord.length > 1,
      personneClasse: saison
        ? "Le classement apparaîtra quand un joueur aura rempli 2 parties de 18 trous."
        : "Aucune partie de 18 trous complète pour l'instant.",
      regle: saison
        ? "Le plus régulier est devant : écart moyen au par, plus la variation d'une partie à l'autre."
        : "Dernière partie de 18 trous de chacun. Le moins de coups gagne.",
      best: resumeDe(ord[0], 1),
      worst: resumeDe(ord.length > 1 ? ord[ord.length - 1] : null, 0),
      eq: {
        avg: vals(T, "avg").length ? f1(moy(vals(T, "avg"))) : "–",
        d: vals(T, "ec").length ? sg(moy(vals(T, "ec"))) : "–",
        gir: vals(T, "gir").length ? pc(moy(vals(T, "gir"))) : "–",
        putt: vals(T, "putt").length ? f1(moy(vals(T, "putt"))) : "–",
      },
      tri: () => set({ sens: -S.sens }),
      triL: S.sens > 0 ? "Voir les derniers" : "Voir les premiers",
      rang: [...(S.sens > 0 ? ord : [...ord].reverse()), ...reste].map((i) => ({
        ...vis(i),
        rk: T[i].val == null ? "–" : rang(T, i),
        sc: T[i].val == null ? "–" : gros(i),
        d: T[i].val == null ? "" : petit(i),
        sub: T[i].val == null ? (J[i].full.length ? "1 partie complète" : "Pas encore classé") : saison ? tend(i)[1] : "Moyenne " + f1(SAISON[i].avg),
        go: voirJ(i),
      })),
      choix: ST.map((x) => ({ l: x[1], ...on(x[0] === S.st), go: () => set({ st: x[0] }) })),
      aLignes: tri.length > 0,
      st: {
        t: !tri.length
          ? "Pas encore de données"
          : bv === wv
            ? noms(bv) + (tri.length > 1 ? " à égalité" : ", seul pour l'instant")
            : noms(bv) + " en tête, " + noms(wv) + " en dernier",
        def: s[4],
        m: ou(m, s[2]),
      },
      lignes: tri.map((i) => {
        const v = Q[i][s[0]];
        return {
          n: J[i].n,
          v: s[2](v),
          p: pos(Q, s, v),
          mp: pos(Q, s, m),
          ball: v === wv && bv !== wv ? "#D8392B" : "#fff",
          rim: v === wv && bv !== wv ? "#8E1F16" : G,
          w: v === bv || v === wv ? 700 : 400,
          go: voirJ(i),
        };
      }),
      tab: [...eq]
        .sort((a, b) => (Q[a].avg ?? 999) - (Q[b].avg ?? 999))
        .map((i) => ({
          n: J[i].n,
          c: ST.map((x) => {
            const v = Q[i][x[0]],
              diff = v != null && best(Q, x) !== worst(Q, x),
              b = diff && v === best(Q, x),
              w = diff && v === worst(Q, x);
            return { v: ou(v, x[2]), bg: b ? "#C3DD8B" : w ? "#F9CFC8" : "transparent", w: b || w ? 700 : 400 };
          }),
        })),
      joueurs: eq.map((i) => ({
        ...vis(i),
        on: i === foc,
        ring: i === foc ? G : "transparent",
        w: i === foc ? 700 : 400,
        go: () => set({ foc: i }),
      })),
      f: fiche(foc),
      aucunePartie: !toutes.length,
      dates: jours.map((x) => ({
        l: +x.slice(8),
        mois: moisCourt(x),
        ...on(x === jour),
        go: () => set({ jour: x, qui: null }),
      })),
      groupes: gr.map(({ p, l }) => {
        const complet = l.length > 0 && l.every((x) => joue(x) === p.nb_trous),
          l2 = [...l].sort((a, b) => joue(b) - joue(a) || tot(a.c) - tot(b.c)),
          z = complet ? tot(l2[0].c) : null,
          w = l2.filter((x) => tot(x.c) === z),
          tous = et(l.map((x) => J[x.i].n));
        return {
          t: complet
            ? et(w.map((x) => J[x.i].n)) + (w.length > 1 ? " à égalité" : " gagne")
            : tous + (l.some(joue) ? " : cartes à compléter" : " : pas encore de score"),
          m: l2.map((x) => {
            const n = joue(x),
              ici = x.i === qui?.i && x.c.partie.id === qui?.c.partie.id;
            return {
              ...vis(x.i),
              sc: n ? tot(x.c) : "–",
              d: n ? sg(ecartPar(x.c)) + (n < p.nb_trous ? " après " + n : "") : "",
              on: ici,
              bg: ici ? L : "transparent",
              w: complet && tot(x.c) === z ? 700 : 400,
              go: () => set({ qui: p.id + x.i }),
            };
          }),
        };
      }),
      carte: qui ? { ok: true, n: J[qui.i].n, q: table(qui.c).slice(0, qui.c.partie.nb_trous / 9) } : {},
      moi: fiche(moi),
      demarrer,
      versAccueil: () => this.aller("joueur"),
      voirFin: () => this.aller("fin", { finId: finie?.id }),
      dep: partie
        ? {
            t: "Partie en cours",
            d: "Avec " + advP + ", " + n + (n > 1 ? " trous joués" : " trou joué") + " sur " + nt + ".",
            b: n ? "Reprendre la partie" : "Remplir ma carte",
            go: () => this.aller("saisie", { trou: null }),
            suppr: R.supprimable(partie),
            supprL: S.suppr ? "Confirmer la suppression" : "Supprimer cette partie",
            supprimer: () => (S.suppr ? (set({ suppr: false, trou: null }), R.supprimer(partie)) : set({ suppr: true })),
            autre: !n && !R.supprimable(partie),
          }
        : invit && R.estVue(invit)
          ? {
              t: depuis(invit) + " vous invite à jouer",
              d: details(invit),
              b: "Accepter et jouer",
              go: accepter,
              autre: true,
              fini: !!finie,
            }
          : {
            t: "Prêt à jouer ?",
            d: "Choisissez deux adversaires du club et c'est parti.",
            b: "Démarrer une partie",
            go: demarrer,
            fini: !!finie,
          },
      places: [0, 1, 2].map((k) => {
        const i = k ? choisis[k - 1] : moi;
        return i == null
          ? { n: "À choisir", i: "+", ab: "#3F7F3C", af: "#fff", bg: "transparent", st: "dashed", bd: "#9FB0A3" }
          : { ...vis(i), n: k ? J[i].n : "Vous", bg: L, st: "solid", bd: L };
      }),
      cherche: S.cherche,
      setCherche: (x) => set({ cherche: x.target.value }),
      personne: !club.length,
      personneL: eq.length < 3 ? "Il faut au moins trois joueurs dans l'équipe. Le capitaine peut en ajouter." : "Aucun joueur du club ne porte ce prénom.",
      club: club.map((i) => {
        const o = choisis.includes(i),
          off = !o && pret;
        return {
          ...vis(i),
          sub: SAISON[i].avg == null ? "Pas encore de partie complète" : "Score moyen " + f1(SAISON[i].avg),
          on: o,
          off,
          b: o ? "Retirer" : "Ajouter",
          bg: o ? G : off ? "#EEF1EA" : L,
          fg: o ? "#fff" : off ? "#5F6E64" : G,
          go: () => set({ adv: o ? choisis.filter((z) => z !== i) : [...choisis, i] }),
        };
      }),
      advMsg: pret
        ? "Vous jouez contre " + advN + "."
        : choisis.length
          ? "Encore un adversaire à choisir."
          : "Choisissez deux adversaires pour commencer.",
      pasPret: !pret,
      goBg: pret ? G : "#DDE3D8",
      goFg: pret ? "#fff" : "#5F6E64",
      trous: [9, 18].map((k) => btn(k + " trous", S.nt === k, () => set({ nt: k }), { fs: "17px" })),
      formatPartie: S.nt + " trous, par " + FB.slice(0, S.nt).reduce((a, b) => a + b, 0),
      commencer: () => this.aller("depart", { confirme: false, vol: false }),
      depart: {
        adv: advN,
        js: [choisis[0], moi, choisis[1]]
          .filter((i) => i != null)
          .map((i, k) => ({
            ...vis(i),
            n: i !== moi ? J[i].n : "Vous",
            m: SAISON[i].avg == null ? "1re partie" : "moy. " + f1(SAISON[i].avg),
            t: i !== moi ? 78 : 96,
            cl: "pose p" + k,
          })),
        op: S.vol ? 1 : 0,
        vol: S.vol ? "vol 1.1s cubic-bezier(.3,.6,.5,1) both" : "none",
        changer: () => this.aller("nouvelle", { vol: false }),
        go: () => {
          if (S.vol) return;
          const f = () => {
            R.nouvellePartie(choisis, S.nt);
            this.aller("saisie", { vol: false, trou: 0, adv: [] });
          };
          if (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches) return f();
          set({ vol: true });
          setTimeout(f, 1200);
        },
      },
      advTrou: autres
        .filter((i) => J[i])
        .map((i) => {
          const x = R.carteDe(partie, i)[trou].s;
          return { ...vis(i), s: x ? x + (x > 1 ? " coups" : " coup") : "En attente" };
        }),
      pasFin: n > 0 && !S.confirme && trou < nt - 1,
      annuler: () => set({ confirme: false }),
      finirVrai: fini,
      finir: () => (n === nt ? fini() : n ? set({ confirme: true }) : this.aller("saisie")),
      fin: { ...bil, ok: !!bil },
      finAttente: manque.length
        ? (bil ? "Résultat provisoire : la carte de " : "Votre carte est enregistrée. Le résultat s'affichera quand la carte de ") +
          nomsDe(manque) +
          (bil ? (manque.length > 1 ? " ne sont pas finies." : " n'est pas finie.") : " se remplira.")
        : bil
          ? ""
          : "Aucun trou n'a été rempli par tous les joueurs : il n'y a pas de résultat à comparer.",
      versSaisie: () => this.aller("saisie"),
      trou: {
        k: trou + 1,
        par: P,
        m: MT[trou],
        fw: P > 3,
        first: trou === 0,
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
      prec: go(Math.max(0, trou - 1)),
      suiv: () =>
        trou < nt - 1
          ? (set({ trou: trou + 1 }), this.z && (this.z.scrollTop = 0))
          : n === nt
            ? fini()
            : n && set({ confirme: true }),
      suivL: trou < nt - 1 ? "Trou suivant" : "Finir la partie",
      bande: c
        .slice(0, nt)
        .map((x, i) => ({
          k: i + 1,
          s: x.s || "·",
          al: "Trou " + (i + 1) + (x.s ? ", " + x.s + " coups" : ", à remplir"),
          bg: x.s ? L : "#fff",
          bd: i === trou ? G : "transparent",
          go: go(i),
        })),
      direct: dir ? { ok: true, q: dir.q, js: dir.js.map((j) => ({ ...j, go: () => set({ vu: j.id }) })), etat: R.etatDirect() } : {},
      cl: cl
        ? {
            ...cl,
            defi: {
              ...cl.defi,
              b: partie ? "Reprendre ma partie" : cl.defi.b,
              go: () => (partie ? this.aller("saisie", { trou: null }) : (demarrer(), set({ adv: cl.defi.id ? [cl.defi.id] : [] }))),
            },
            vues: [
              ["parties", "Dernières parties"],
              ["classement", "Classement"],
            ].map(([k, l]) => ({ l, ...on(clas === (k === "classement"), "transparent"), go: () => set({ vueClub: k, ouvert: null }) })),
            surParties: !clas,
            surRang: clas,
            parties: cl.parties.map((j) => ({
              ...j,
              ouvert: j.id === ouvert,
              vide: !j.joue,
              go: () => set({ ouvert: j.id === ouvert ? null : j.id }),
            })),
          }
        : {},
      detail: ouvert
        ? { q: table(J[ouvert].full[J[ouvert].full.length - 1]) }
        : dir
        ? { t: vu === moiVu ? "Ma carte" : "Carte de " + J[vu].n, q: table(cVu).slice(0, suivie.nb_trous / 9) }
        : {},
      live: {
        tot: tot(c),
        d: n ? sg(ld) : "–",
        n,
        nt,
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
  ecranConnexion(S) {
    const set = (x) => this.setState({ bien: false, ...x });
    return {
      zone: this.zone,
      is: { connexion: true },
      cnx: { entrer: !S.mdp, choisir: S.mdp === "choisir", fait: S.mdp === "fait" },
      pw2: S.pw2,
      setPw2: (x) => set({ pw2: x.target.value }),
      toucheMdp: (x) => x.key === "Enter" && this.changer(),
      changer: () => this.changer(),
      changerL: S.occupe ? "Enregistrement…" : "Enregistrer",
      apresMdp: () => this.apresMdp(),
      annulerMdp: () => this.annulerMdp(),
      msgFg: S.bien ? "#1D5430" : "#B92C21",
      roles: [
        ["admin", "Capitaine"],
        ["joueur", "Joueur"],
      ].map(([k, l]) => {
        const b = S.role === k;
        return { l, on: b, bg: b ? G : "transparent", fg: b ? "#fff" : INK, go: () => set({ role: k, msg: "" }) };
      }),
      mail: S.mail,
      setMail: (x) => set({ mail: x.target.value }),
      pw: S.pw,
      setPw: (x) => set({ pw: x.target.value }),
      touche: (x) => x.key === "Enter" && this.connexion(),
      pwType: S.voir ? "text" : "password",
      voir: () => set({ voir: !S.voir }),
      voirL: S.voir ? "Masquer" : "Afficher",
      msg: S.msg,
      oubli: () => this.oubli(),
      occupe: !!S.occupe,
      entrerL: S.occupe ? "Connexion…" : ENTREE_LIBRE && !(S.mail.trim() && S.pw) ? "Entrer" : "Se connecter",
      entrer: () => this.connexion(),
      libre: ENTREE_LIBRE,
      exemple: () => this.entrerLibre(),
    };
  }
}
