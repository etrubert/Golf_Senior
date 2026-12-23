/* ===== TES RÉGLAGES : le seul fichier à modifier pour brancher l'app ===== */
const REGLAGES = {
  // false : retire l'espace directeur et son classement, il ne reste que le joueur
  espaceDirecteur: true,

  // Appelé quand le joueur finit sa partie. "partie" contient la date, le nombre de trous
  // et, pour chacun des trois joueurs, son score et sa carte trou par trou :
  // coups, fairway, greenEnRegulation, putts, bunker.
  quandPartieFinie(partie) {
    console.log("Partie finie", partie);
    // Exemple pour l'envoyer à ton back :
    // fetch("/api/parties", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(partie) });
  },
};
