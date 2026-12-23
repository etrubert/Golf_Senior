# Stats golf

App de statistiques pour l'équipe : saisie des cartes, parties, classement en stroke play brut, fiches joueurs et vue capitaine. Les données sont enregistrées dans Supabase.

## 1. Lancer l'app

Il faut [Node.js](https://nodejs.org) 22.12 ou plus récent. Dans le terminal de l'IDE, à la racine du projet :

```
npm install
npm run dev
```

Ouvrir l'adresse affichée (en général http://localhost:5173). Tant que Supabase n'est pas relié, l'app montre un exemple avec des joueurs fictifs et n'enregistre rien.

## 2. Relier Supabase

1. Créer un projet sur [supabase.com](https://supabase.com).
2. **Créer le compte de l'équipe** : Authentication > Users > Add user > Create new user. Mettre un e-mail et un mot de passe, et cocher la confirmation automatique. **Le mot de passe est le code que les joueurs taperont** : prenez-en un long. L'e-mail reste lisible dans le code du site, évitez donc votre adresse personnelle.
3. **Créer les tables** : SQL Editor, coller tout le contenu de `supabase/schema.sql`, puis Run.
4. **Relier l'app** : copier `.env.example` sous le nom `.env` et remplir les trois lignes. L'adresse et la clé « publishable » sont dans le bouton **Connect** du projet. Ne jamais mettre ici la clé « secret » : elle donne tous les droits.
5. Relancer `npm run dev`, taper le code, puis créer l'équipe dans l'onglet Équipe.

## 3. Mettre en ligne

`npm run build` crée le dossier `dist`, à publier chez un hébergeur de sites (Vercel, Netlify...). Si l'hébergeur construit le site lui-même, y recopier les trois variables du fichier `.env`.

## Le nouveau front (maquette)

Il est dans `public/front/`, séparé de l'app : il ne lit et n'écrit rien dans Supabase, et ses joueurs sont fictifs. Après `npm run dev`, ouvrir http://localhost:5173/front/index.html.

| Fichier | Rôle |
| --- | --- |
| `public/front/js/ecrans/` | Le dessin de chaque écran, un fichier par écran |
| `public/front/js/regles.js` | Stats, green en régulation, bunker, résumé de partie |
| `public/front/js/app.js` | Ce que font les boutons |
| `public/front/js/donnees.js` | Joueurs et scores d'exemple |
| `public/front/js/reglages.js` | Retirer l'espace directeur, récupérer la partie finie |

## Bon à savoir

- **Un seul code pour toute l'équipe.** Chacun choisit son nom, et toute personne qui a le code peut modifier toutes les cartes. Pour couper un accès, changer le mot de passe du compte ; les téléphones déjà connectés le restent jusqu'à ce que leur session soit fermée.
- **Sans réseau**, les scores restent sur le téléphone et partent au retour de la connexion. Le site en ligne se rouvre même sans réseau après une première visite (pas avec `npm run dev`).
- **Offre gratuite de Supabase** : un projet presque inutilisé pendant 7 jours est mis en pause. Il se réactive depuis le tableau de bord avec « Resume project », pendant un an au maximum. À surveiller hors saison.
- **Garder une copie** : dans SQL Editor, lancer `select * from trous_detail;` puis exporter le résultat en CSV, lisible dans Excel.

## Où est quoi

| Fichier | Rôle |
| --- | --- |
| `src/app.js` | Point d'entrée : navigation, boutons, enregistrement |
| `src/vues.js` | Les écrans |
| `src/stats.js` | Calcul des statistiques et du résultat des parties |
| `src/base.js` | Tout ce qui parle à Supabase |
| `src/etat.js` | Données en mémoire |
| `src/parcours.js` | Pars et longueurs de Fontainebleau |
| `src/exemple.js` | Joueurs et scores fictifs de l'exemple |
| `src/outils.js` | Dates, nombres, mémoire du téléphone |
| `src/style.css` | Couleurs et mise en page |
| `public/sw.js` | Réouverture sans réseau |
| `supabase/schema.sql` | Tables et droits d'accès |

Le classement général (le plus régulier par rapport au par) est calculé par `classement` dans `src/stats.js`. Il s'affiche en version simple dans l'onglet Classement et en détail dans l'onglet Capitaine. Une partie ou une journée se classe au stroke play brut (`vClass`, dans `src/vues.js`). Les longueurs du parcours viennent de GolfPass et restent à vérifier avec la carte papier du club.
