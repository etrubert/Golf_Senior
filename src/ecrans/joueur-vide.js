import { ECRANS } from './_cadre.js';
ECRANS["joueur-vide"] = `
  <div style="background: #fff; border-radius: 20px; padding: 16px; display: flex; flex-direction: column; gap: 12px; align-items: center; text-align: center; padding: 28px 20px">
    <h2 style="margin: 0; font-size: 19px; font-weight: 700; line-height: 1.25">Pas de partie en cours</h2>
    <p style="margin: 0; font-size: 14px; line-height: 1.45; color: #52645A; font-size: 15px">Démarrez une partie et choisissez vos deux adversaires.</p>
    <button onClick="{{ demarrer }}" style="font-family: inherit; cursor: pointer; border: 0; min-height: 54px; border-radius: 27px; background: #1D5430; color: #fff; font-size: 17px; font-weight: 600; padding: 0 20px; width: 100%">Démarrer une partie</button>
  </div>
`;
