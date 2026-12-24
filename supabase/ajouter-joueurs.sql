-- Relier les comptes aux joueurs. À lancer dans Supabase > SQL Editor, APRÈS schema.sql.
--
-- 1. Créer chaque compte : Authentication > Users > Add user (cocher « Auto Confirm User »).
-- 2. Coller ces lignes dans SQL Editor, y mettre les vrais e-mails et prénoms, puis Run.
--
-- Remplir les vrais e-mails dans SQL Editor seulement, pas dans ce fichier : il part sur GitHub.
-- Relancer une ligne met à jour le nom et le rôle du joueur, sans toucher à ses scores.

select prive.ajouter_joueur('directeur@exemple.fr', 'Prénom', 'directeur');
select prive.ajouter_joueur('joueur1@exemple.fr', 'Prénom');
select prive.ajouter_joueur('joueur2@exemple.fr', 'Prénom');
