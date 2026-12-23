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
  dessiner();
};
addEventListener("hashchange", demarrerAppli);
demarrerAppli();
