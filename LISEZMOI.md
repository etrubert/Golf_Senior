# Stats golf

App de statistiques pour l'équipe : espace joueur (saisie de sa carte, résultat de la partie) et espace capitaine (classement, statistiques, fiches, parties). Les données sont enregistrées dans Supabase.

## 1. Lancer l'app

Il faut [Node.js](https://nodejs.org) 22.12 ou plus récent. Dans le terminal de l'IDE, à la racine du projet :

```
npm install
npm run dev
```

Ouvrir l'adresse affichée (en général http://localhost:5173). Pour l'instant l'entrée est libre : toucher « Entrer » sans rien remplir ouvre l'app avec des joueurs fictifs, et rien n'est enregistré. Avec un e-mail et un mot de passe, on entre avec les vraies données. Pour rendre la connexion obligatoire, mettre `ENTREE_LIBRE` à `false` dans `src/app.js`.

## 2. Relier Supabase

1. Créer un projet sur [supabase.com](https://supabase.com).
2. **Créer les tables** : SQL Editor, coller tout le contenu de `supabase/schema.sql`, puis Run.
3. **Créer un compte par personne** : Authentication > Users > Add user > Create new user, avec un e-mail et un mot de passe, en cochant la confirmation automatique.
4. **Relier chaque compte à un joueur** : suivre `supabase/ajouter-joueurs.sql`, avec au moins un capitaine (dans la base, son rôle s'écrit `directeur`). Un compte qui n'est relié à personne ne voit rien.
5. **Relier l'app** : copier `.env.example` sous le nom `.env` et remplir les deux lignes. L'adresse et la clé « publishable » sont dans le bouton **Connect** du projet. L'adresse finit par `.supabase.co` : ce n'est pas celle du tableau de bord. Ne jamais mettre ici la clé « secret » : elle donne tous les droits.
6. **Fermer les inscriptions** : Authentication > Sign In / Providers, désactiver « Allow new users to sign up ».
7. Relancer `npm run dev`, puis se connecter avec son e-mail et son mot de passe.

### Mot de passe oublié

Sur l'écran de connexion, le joueur écrit son e-mail et touche « Mot de passe oublié ? ». Il reçoit un lien qui rouvre l'app, où il choisit son nouveau mot de passe. Supabase l'enregistre aussitôt. À régler une seule fois dans Supabase :

1. **Adresse de l'app** : Authentication > URL Configuration. Dans « Site URL », mettre l'adresse du site en ligne. Dans « Redirect URLs », ajouter cette même adresse et `http://localhost:5173/` pour les essais. Mettre le `/` à la fin.
2. **Envoi des e-mails** : l'envoi fourni par Supabase n'écrit qu'aux membres du compte Supabase, 2 e-mails par heure au maximum. Pour écrire aux joueurs, ouvrir Authentication > Emails > SMTP Settings, activer « Custom SMTP » et remplir les informations d'un service d'envoi. Avec une adresse Gmail : serveur `smtp.gmail.com`, port `587`, l'adresse Gmail comme utilisateur et comme expéditeur, et un « mot de passe d'application » Google (il faut la validation en deux étapes). Ce mot de passe se colle dans Supabase seulement, jamais dans ce projet.
3. **Texte en français** : Authentication > Emails > Templates > Reset Password. Objet : `Stats golf : nouveau mot de passe`. Texte :

```html
<h2>Nouveau mot de passe</h2>
<p>Touchez ce lien pour choisir un nouveau mot de passe pour Stats golf :</p>
<p><a href="{{ .ConfirmationURL }}">Choisir mon mot de passe</a></p>
<p>Si vous n'avez rien demandé, ne faites rien.</p>
```

En secours, le capitaine peut donner un nouveau mot de passe dans SQL Editor, avec le bon e-mail :

```sql
update auth.users
set encrypted_password = extensions.crypt('nouveau-mot-de-passe', extensions.gen_salt('bf'))
where email = 'joueur@exemple.fr';
```

Ne pas supprimer le compte pour le recréer : le joueur serait séparé de ses anciens scores.

### Qui peut faire quoi

| | Joueur | Capitaine |
| --- | --- | --- |
| Voir l'équipe, les cartes et les classements | oui | oui |
| Créer une partie | s'il y joue | oui |
| Remplir ou corriger une carte | la sienne | toutes |
| Changer ou supprimer une partie | la sienne, tant qu'aucun autre joueur n'a commencé | toutes |
| Gérer les joueurs et le parcours | non | oui |

### Les classements dans la base

| Vue | Contenu |
| --- | --- |
| `classement` | Classement général, le plus régulier par rapport au par |
| `classement_parties` | Résultat de chaque partie, stroke play brut |
| `classement_jours` | Résultat de chaque journée, tous groupes confondus |
| `trous_detail` | Une ligne par trou joué, pour Excel |

## 3. Mettre en ligne

`npm run build` crée le dossier `dist`, à publier chez un hébergeur de sites (Vercel, Netlify...). Si l'hébergeur construit le site lui-même, y recopier les deux variables du fichier `.env`.

## Bon à savoir

- **Chacun remplit sa carte** dans l'app, le capitaine aussi. Pour corriger la carte d'un autre, le capitaine passe par Table Editor dans Supabase. Ajouter ou retirer un joueur se fait aussi dans Supabase.
- **Classement** : il faut au moins 2 parties de 18 trous complètes pour y entrer.
- **En direct** : pendant une partie, l'onglet « Ma carte » montre les trois joueurs trou par trou. Chaque score part tout seul ; en plus du temps réel de Supabase, l'app relit la partie toutes les 5 secondes.
- **Une partie démarre** : les joueurs choisis voient une notification dans l'app avec « Accepter et jouer ». Le capitaine en voit une aussi et suit la partie trou par trou dans l'onglet « Parties ». L'app doit être ouverte : fermée, elle affiche la notification à la réouverture.
- **Le club** : dans la partie joueur, cet onglet compare la dernière partie de 18 trous de chacun à la vôtre et montre le classement général. Il se met à jour dès qu'une carte arrive dans Supabase.
- **Sans réseau**, les scores restent sur le téléphone et partent au retour de la connexion. Le site en ligne se rouvre même sans réseau après une première visite (pas avec `npm run dev`).
- **Offre gratuite de Supabase** : un projet presque inutilisé pendant 7 jours est mis en pause. Il se réactive depuis le tableau de bord avec « Resume project », pendant un an au maximum. À surveiller hors saison.
- **Garder une copie** : dans SQL Editor, lancer `select * from trous_detail;` puis exporter le résultat en CSV, lisible dans Excel.

## Où est quoi

| Fichier | Rôle |
| --- | --- |
| `src/main.js` | Point d'entrée : ouvre la session et dessine l'écran |
| `src/app.js` | Ce que font les boutons et ce que chaque écran affiche |
| `src/ecrans/` | Le dessin de chaque écran, un fichier par écran |
| `src/regles.js` | Stats, green en régulation, classement, résumé de partie |
| `src/donnees.js` | Données en mémoire, envoi, garde sur le téléphone sans réseau |
| `src/base.js` | Tout ce qui parle à Supabase |
| `src/parcours.js` | Pars et longueurs de Fontainebleau |
| `src/exemple.js` | Joueurs et scores fictifs de l'exemple |
| `src/moteur.js` | Transforme les écrans en page web |
| `src/style.css` | Couleurs et mise en page |
| `public/sw.js` | Réouverture sans réseau |
| `supabase/schema.sql` | Tables, droits d'accès et classements |
| `supabase/ajouter-joueurs.sql` | Relier les comptes aux joueurs |

Le classement général (le plus régulier par rapport au par) est calculé dans `src/regles.js`, avec la même règle que la vue `classement` de la base. Les longueurs du parcours viennent de GolfPass et restent à vérifier avec la carte papier du club.
