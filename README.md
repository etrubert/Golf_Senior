# Stats golf

Application web pour l'équipe seniors du Golf de Fontainebleau. Chaque joueur saisit sa carte sur son téléphone, trou par trou. Les autres joueurs et le capitaine voient les scores arriver en direct, et le classement de l'équipe se calcule tout seul.

| Invitation à jouer | Partie en direct | Le club | Espace capitaine |
| --- | --- | --- | --- |
| ![Une notification propose d'accepter une partie](docs/invitation.png) | ![Les cartes des trois joueurs côte à côte](docs/ma-carte.png) | ![La dernière partie de chaque joueur](docs/le-club.png) | ![Le classement et les moyennes de l'équipe](docs/capitaine.png) |

*Les joueurs et les scores de ces images sont fictifs.*

## Ce que fait l'app

### Côté joueur

- **Accueil** : sa dernière partie, son rang, ses moyennes et ses points forts.
- **Démarrer une partie** : choisir deux adversaires, sur 9 ou 18 trous. Ils reçoivent une notification dans l'app et peuvent accepter et jouer tout de suite.
- **Saisir** : pour chaque trou, le nombre de coups, les putts, le fairway, le green et le bunker.
- **Ma carte** : les cartes des joueurs de la partie côte à côte, mises à jour en direct.
- **Fin de partie** : le résultat, le tournant du match et la comparaison des statistiques.
- **Le club** : la dernière partie de chacun comparée à la sienne, et le classement général.

### Côté capitaine

- **Accueil** : le classement et les moyennes de l'équipe.
- **Stats** : qui est fort, et dans quel domaine.
- **Joueurs** : la fiche détaillée de chacun.
- **Parties** : les parties en cours, suivies trou par trou, et toutes les parties passées. Une notification prévient quand une partie démarre.

### Pour tous

- Conçue d'abord pour l'iPhone, l'app s'affiche aussi sur tablette et ordinateur.
- Sans réseau, les scores restent sur le téléphone et partent au retour de la connexion.
- En cas de mot de passe oublié, un lien reçu par e-mail permet d'en choisir un nouveau.

## Le classement

Le **plus régulier** est premier. Pour chaque joueur, l'app additionne deux nombres, calculés sur ses parties complètes de 18 trous :

1. son écart moyen au par ;
2. sa variation, c'est-à-dire de combien de coups ses parties s'éloignent en moyenne de cet écart.

Par exemple, un joueur qui joue en moyenne à +7,3 avec une variation de 2,1 obtient **+9,4**. Le plus petit total est devant. Il faut au moins 2 parties complètes pour être classé.

## Essayer l'app

Il faut [Node.js](https://nodejs.org) 22.12 ou plus récent.

```
git clone https://github.com/etrubert/Golf_Senior.git
cd Golf_Senior
npm install
npm run dev
```

Ouvrir ensuite http://localhost:5173 et toucher **Entrer sans compte**. L'app s'ouvre avec des joueurs fictifs et rien n'est enregistré : Supabase n'est pas nécessaire pour l'essayer.

Pour enregistrer de vraies parties, il faut relier un projet Supabase. Les étapes sont dans le [guide d'installation](LISEZMOI.md) : créer les tables, ajouter les joueurs, régler l'envoi des e-mails et mettre en ligne.

## Comment c'est fait

| Partie | Outil |
| --- | --- |
| Interface | JavaScript, HTML et CSS, sans framework |
| Construction du site | [Vite](https://vite.dev) |
| Base de données, comptes et temps réel | [Supabase](https://supabase.com) |

```
src/          l'app : écrans, calculs, échanges avec Supabase
supabase/     les tables, les droits d'accès et les classements en SQL
public/       la réouverture sans réseau
docs/         les images de ce README
LISEZMOI.md   le guide d'installation et le rôle de chaque fichier
```

Les droits d'accès sont vérifiés par la base elle-même : un joueur lit toute l'équipe mais ne remplit que sa carte, et un compte qui n'est relié à aucun joueur ne voit rien.

## Où en est le projet

- L'entrée sans compte est ouverte pour les essais. Un réglage, décrit dans le guide, rend la connexion obligatoire.
- Les notifications s'affichent quand l'app est ouverte, pas sur l'écran verrouillé.
- L'app ne connaît qu'un parcours, Fontainebleau (par 72).

La police Lexend est distribuée sous [licence SIL Open Font](src/fonts/LICENCE.txt).
