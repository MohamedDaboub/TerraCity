# TerraCity 0.8.3 — prestige et spécialistes

Après `npm ci`, lancer `npm run simuler`. Les 71 parcours terminent les 16 bâtiments au niveau 5 000. Durées écoulées depuis le premier lancement, pauses et reconstructions comprises. Les durées sont arrondies à l’heure.

| Trois sessions de 10 min par jour | Sans vidéo | Avec vidéos |
|---|---:|---:|
| Sans prestige ni spécialistes | 16 j 16 h | 6 j |
| Un prestige sans spécialistes | 7 j | 3 j |
| Spécialistes seuls | 5 j | 2 j 16 h |
| Spécialistes et un prestige | 4 j 4 h | 2 j 8 h |
| Spécialistes et trois prestiges | 4 j | 2 j 8 h |

Les lignes avec spécialistes donnent la médiane de dix tirages reproductibles par scénario. Avec un prestige, les temps sans pub vont de 88 à 112 heures. Avec vidéos, tous les tirages terminent à la même ouverture après 56 heures. Les trois prestiges ne font donc pas gagner une session entière avec vidéos. Les multiplicateurs améliorent les revenus, mais reconstruire la ville prend aussi du temps.

À une session quotidienne, un essai avec spécialistes et un prestige donne 13 jours sans vidéo ou 7 jours avec. À trois sessions quotidiennes, le test de dix prestiges donne 4 jours ou 2 jours et 16 heures sur ce même tirage. Ces deux contrôles utilisent uniquement la graine 83.

## Comparaison

En 0.8.2, le parcours sans prestige ni spécialistes durait 14 j 16 h sans pub et 5 j 8 h avec pub. À trois sessions par jour, l’allongement est de 14 % et 13 % environ. Le prix des améliorations progresse plus vite après 100, avec une majoration qui atteint 20 % à partir du niveau 5 000. Les premiers niveaux restent inchangés.

Sur les trois premières graines communes, la médiane avec un prestige et des spécialistes passe de 40 à 104 heures sans vidéo et de 40 à 56 heures avec vidéos. Les multiplicateurs des spécialistes se cumulaient par multiplication avec le prestige. Désormais, leur contribution aux revenus est le logarithme naturel de leur multiplicateur individuel et s’ajoute à celle des autres spécialistes et du prestige. Les points de recherche gardent leur calcul. Après +100 %, les dividendes augmentent plus lentement. Les actions et les rangs déjà obtenus sont conservés. Une ville avancée peut rapporter moins après mise à jour.

## Méthode et limites

- Même stratégie de construction que dans [le rapport précédent](EQUILIBRAGE_0.8.2.md). Achats au prix d’entrée le plus bas par lots de 100 maximum, jusqu’à cinq décisions par tranche de 15 secondes. Revenu automatique lissé, collecte manuelle par tranche de 15 secondes, plafond hors ligne de deux heures à 65 %.
- Chaque prestige demandé se déclenche dès le premier contrôle après un milliard de recettes. Le simulateur remet à zéro le budget de jeu en le ramenant au montant initial, les niveaux, les managers, les affectations et les recettes du cycle. Les actions, les spécialistes et leurs rangs sont conservés. Aucun avantage de prestige acheté.
- Le contremaître de départ est disponible. Jusqu’à trois coffres payés en jeu par session si chacun coûte au plus 10 % du budget courant. Tirages et doublons selon le code de production. Réaffectation optimisée toutes les deux minutes par ordre de rendement, deuxième place au niveau 25.
- Les vidéos simulent le boost ×2 de deux heures, les gains hors ligne doublés, un coffre rare ou supérieur par session avec spécialistes et +25 % d’actions à chaque prestige. Les vidéos sont supposées disponibles, réussies et de durée nulle. Aucune diffusion réelle.
- Ces calculs utilisent les formules du jeu dans un simulateur de stratégie, sans technologie, modules, récompenses de succès, événements ni pouvoirs temporaires des managers. Les durées ne prédisent pas le comportement des joueurs. Les sessions espacées de huit heures produisent des résultats par paliers.
