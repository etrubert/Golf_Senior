/* Carte de score de Fontainebleau : pars, longueurs par départ */
export const FB = [4, 3, 5, 4, 4, 4, 3, 5, 4, 3, 5, 5, 4, 3, 4, 4, 4, 4],
  H = [...Array(18).keys()].map((i) => i + 1);
/* Longueurs en yards (GolfPass), affichées en mètres */
export const TEES = {
  noir: [
    'Noir',
    '#111',
    [336, 177, 527, 437, 373, 437, 184, 568, 331, 205, 577, 455, 409, 159, 453, 378, 285, 437],
  ],
  blanc: [
    'Blanc',
    '#fff',
    [336, 177, 527, 411, 359, 429, 184, 568, 331, 191, 554, 455, 384, 159, 431, 378, 285, 420],
  ],
  jaune: [
    'Jaune',
    '#f4c400',
    [323, 173, 514, 399, 334, 411, 172, 548, 313, 165, 528, 425, 366, 150, 381, 367, 253, 376],
  ],
  bleu: [
    'Bleu',
    '#2468d8',
    [297, 157, 474, 362, 294, 369, 138, 530, 296, 150, 490, 400, 341, 143, 334, 331, 226, 349],
  ],
  rouge: [
    'Rouge',
    '#d8322a',
    [288, 148, 429, 339, 278, 358, 127, 490, 254, 140, 449, 381, 289, 133, 324, 322, 208, 317],
  ],
};
export const FN = 'Golf de Fontainebleau';
export const mt = (t, k) => Math.round(TEES[t][2][k - 1] * 0.9144);
