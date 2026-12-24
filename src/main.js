/* Point d'entrée : ouvre la session, dessine l'écran et le garde à jour */
import './style.css';
import { ECRANS } from './ecrans/_cadre.js';
import './ecrans/connexion.js';
import './ecrans/depart.js';
import './ecrans/directeur-accueil.js';
import './ecrans/directeur-stats.js';
import './ecrans/directeur-joueurs.js';
import './ecrans/directeur-parties.js';
import './ecrans/joueur-accueil.js';
import './ecrans/joueur-nouvelle-partie.js';
import './ecrans/joueur-saisie.js';
import './ecrans/joueur-carte.js';
import './ecrans/joueur-fin.js';
import './ecrans/joueur-club.js';
import './ecrans/joueur-vide.js';
import { lireModele, deplier, mettreAJour } from './moteur.js';
import { Component } from './app.js';
import { calculer } from './regles.js';
import { surChangement, reveiller } from './donnees.js';

const cadre = document.getElementById('stats-golf'),
  modele = lireModele(ECRANS._cadre.replace(/\{\{> ([\w-]+)\}\}/g, (_, n) => ECRANS[n] || ''));
let prevu = false;
const dessiner = () => {
  if (prevu) return;
  prevu = true;
  queueMicrotask(() => {
    prevu = false;
    mettreAJour(cadre, deplier(modele, appli.renderVals(), '', []), false);
  });
};
const appli = new Component({ dessiner });
surChangement(() => {
  calculer();
  appli.verifier();
  dessiner();
});
addEventListener('online', reveiller);
addEventListener('offline', dessiner);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) reveiller();
});
appli.demarrer();

if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
