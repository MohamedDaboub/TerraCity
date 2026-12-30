# TerraCity 0.8.2 — progression jusqu’au niveau 5 000

Lancer `npm run simuler` après `npm ci`. Les six scénarios utilisent les fonctions de prix, de production et de revenus hors ligne du jeu. Les résultats sont exprimés en temps écoulé depuis la première ouverture, pauses comprises. Le test s’arrête quand les 16 bâtiments ont atteint le niveau 5 000. Il ne fixe aucune limite dans le jeu.

| Sessions de 10 min par jour | Bonus | 0.8.1 | 0.8.2 | Vidéos simulées en 0.8.2 |
|---|---|---:|---:|---:|
| 3 | Aucun | 40 h 05 | 14 j 16 h | 0 |
| 3 | Production ×2 | — | 8 j 8 h | 26 |
| 3 | Production ×2 et gains hors ligne doublés | 32 h 09 | 5 j 8 h | 33 |
| 1 | Aucun | 5 j 00 h 05 | 44 j | 0 |
| 1 | Deux bonus vidéo | 4 j 00 h 09 | 16 j | 33 |
| 3 | Prestige ×2 permanent, sans vidéo | 32 h 09 | 8 j 00 h 06 | 0 |

## Capitole, trois sessions quotidiennes

| Niveau | Sans vidéo | Avec les deux bonus |
|---:|---:|---:|
| 1 | 16 h | 8 h 03 |
| 100 | 24 h 03 | 16 h 06 |
| 500 | 48 h 02 | 32 h 04 |
| 1 500 | 88 h | 56 h |
| 3 000 | 120 h | 64 h |
| 5 000 | 352 h | 128 h |

En 0.8.1, le passage de 3 000 à 5 000 prenait moins de deux minutes dans les deux scénarios. Il prend désormais 232 h sans vidéo et 64 h avec les deux bonus. Le dernier segment représente donc près des deux tiers du parcours sans vidéo. C’est le premier point à surveiller lors des essais sur téléphone.

## Réglages

- Chacun des 16 bâtiments suit une courbe distincte. Le Capitole coûte 1 T puis 2 T, même avec les réductions. Les remises s’appliquent à la part variable du prix. À bonus constants, chaque niveau coûte plus cher que le précédent.
- Les bonus de la gare, de la recherche et du Capitole progressent plus lentement après le niveau 10. Les revenus des villes avancées peuvent donc baisser après la mise à jour.
- Le prestige rapporte cinq parts au premier million puis cinq de plus par multiplication des gains par dix, avec des paliers intermédiaires. Les parts acquises sont conservées.

## Hypothèses et limites

Départ vide dans la vallée. Sessions espacées de 8 ou 24 heures. Toutes les 15 secondes, le simulateur choisit jusqu’à cinq fois l’action au prix d’entrée le plus bas. Il construit, recrute un responsable puis achète jusqu’à 100 niveaux par action selon le budget. La production automatique est lissée à la seconde, avec prise en compte du réseau électrique. Une collecte manuelle par bâtiment non automatisé est comptée par tranche de 15 secondes.

Les revenus hors ligne sont plafonnés à deux heures à 65 %. Les vidéos sont supposées disponibles et réussies, sans compter leur durée. Une vidéo active la production ×2 pendant deux heures à chaque ouverture et une autre peut doubler les gains hors ligne au retour. Aucune publicité réelle n’est lancée.

Aucun redémarrage de prestige, spécialiste, module, pouvoir temporaire de responsable, recherche technologique, récompense de succès ou événement. Les durées sont des estimations pour cette stratégie, pas une moyenne de joueurs. Le scénario de prestige isole un multiplicateur initial fixe. Le tiret indique un scénario non mesuré sur la version précédente.
