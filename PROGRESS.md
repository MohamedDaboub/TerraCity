# PROGRESS.md — Mise à niveau « Vrai Idle Tycoon Pro »

> Sauvegarde continue (`npm run build` + `git commit` après chaque étape).

## Étape 1 — Économie 1 Trillion, Prestige (+10 %) & Anti-triche
- [x] Formatage grands nombres (`K`, `M`, `Md`, `T`, `Qa`, `Qi`) dans `format.ts`
- [x] Échelle exponentielle des 12 secteurs (`20 $` → **Capitole `1,00 T $`**) + paliers `10/25/50/100/150/200`
- [x] Système de **Prestige / Cotation en Bourse** (`config/prestige.ts` : `+10 %`/Action, `+12 %` via Boutique Prestige, `+25 %` bonus Pub, 4 améliorations permanentes)
- [x] **Sécurité anti-triche** (`src/core/security/antiCheat.ts` : sauvegarde signée + backup, anti-clock-tampering, cooldowns anti-spam, `isDevToolsEnabled()` strict prod/dev)
- [x] Store Zustand `v5` + `npm run build` + commit Git

## Étape 2 — Portraits humains réalistes, Pouvoirs actifs Managers & Cartes riches
- [x] Composant `CharacterPortrait.tsx` (auto-chargement `public/portraits/{id}.png` + 24 portraits humains SVG illustrés avec cadres de rareté métalliques)
- [x] Pouvoirs actifs des 12 Managers (durée + cooldown + reset Pub)
- [x] Refonte riche des cartes `Infrastructures`, `Managers`, `Spécialistes` & `ChestRevealModal` (`BuildingThumbnail.tsx`, aperçu exact `+X $/s`, mini-portraits équipés)

## Étape 3 — Vrai Marché Tycoon & Écran Prestige / Bourse
- [x] `ShopHubPage.tsx` : Boost `×2` cumulable (`+2 h`, max `12 h`), Coffre Pub `Rare+` (CD `30 min`), Sauts dans le temps (`+30 min` Pub/j, `+1h/+4h/+24h`), Inventaire de Jetons (`×2/×5/×10/×20`), Coffres avec taux de drop transparents
- [x] Écran **Prestige / Bourse** (`PrestigeView.tsx` dans l'onglet `Tech / Prestige` + pastille `BottomNavBar`)

## Étape 4 — 6 leviers Pubs, Investisseur VIP, Missions en chaîne & Docs
- [x] Bouton flottant **Investisseur VIP (Hélicoptère)** toutes les 3–4 min (`+15 min` revenus contre 1 Pub)
- [x] Bannière discrète d'avertissement anti-triche (`integrityWarning`) + cooldown `30 min` & `+2 h` dans `MapSideButtons` + plafond hors-ligne dans `OfflineModal`
- [x] Missions guidées en chaîne (`10` étapes jusqu'à `1,00 T $` & Prestige)
- [x] Mise à jour `ASSETS_GUIDE.md` (nomenclature `public/portraits/{id}.png`) et `CODEX_HANDOFF.md`

## Étape 5 — Vérification finale `390×844`
- [x] Portraits humains + cadres rareté + badges pouvoirs actifs visibles avant & après embauche
- [x] Capitole exact à `1,00 T $` au Niv. 1 (`dam - 1` discount fix) et notation `K/M/Md/T`
- [x] Écran Prestige / Bourse (`+10 %` permanent par Action, boutique 4 perks, confirmation Pub `+25 %`)
- [x] Aucun bouton cheat visible & altération `localStorage` rejetée par signature (vérifié via Node harness + QA UI)
