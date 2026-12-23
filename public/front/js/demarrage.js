const cadre = document.getElementById("stats-golf"),
  modele = lireModele(ECRANS._cadre.replace(/\{\{> ([\w-]+)\}\}/g, (_, n) => ECRANS[n] || ""));
let appli,
  prevu = false;
const dessiner = () => {
  if (prevu) return;
  prevu = true;
  queueMicrotask(() => {
    prevu = false;
    mettreAJour(cadre, deplier(modele, appli.renderVals(), "", []), false);
  });
};
/* Téléphone : l'écran remplit la largeur. Plus grand : un téléphone centré. */
function taille() {
  const l = document.documentElement.clientWidth,
    h = window.innerHeight,
    mobile = l <= 500,
    z = mobile ? l / 390 : 1;
  cadre.classList.toggle("mobile", mobile);
  cadre.style.zoom = z;
  appli.props.haut = mobile ? Math.floor(h / z) : Math.min(844, h - 32);
  dessiner();
}
const NOMS_ECRANS = [
  "connexion",
  "accueil",
  "stats",
  "fiche",
  "parties",
  "joueur",
  "nouvelle",
  "depart",
  "saisie",
  "carte",
  "fin",
];
const demande = () => (NOMS_ECRANS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "connexion");
const demarrerAppli = () => {
  appli = new Component({
    ecran: demande(),
    directeur: REGLAGES.espaceDirecteur,
    finPartie: REGLAGES.quandPartieFinie,
  });
  cadre.replaceChildren();
  taille();
};
addEventListener("resize", taille);
addEventListener("hashchange", demarrerAppli);
demarrerAppli();
