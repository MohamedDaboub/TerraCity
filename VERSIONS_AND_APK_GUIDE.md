# Obtenir et mettre à jour TerraCity Idle sur Android

La première version Terre est **0.8.0**, avec le code Android **8**. Le service GitHub Actions installe les outils sur une machine temporaire. Aucun Android Studio, JDK ou SDK Android n’est nécessaire sur votre PC pour construire l’APK.

## 1. Préparer le dépôt une fois

1. Créez un dépôt GitHub privé si nécessaire. Avec GitHub Desktop, ajoutez le dossier du projet existant, vérifiez les fichiers, faites un commit puis publiez le dépôt ou utilisez **Push origin** pour un dépôt déjà lié.
2. Vérifiez dans GitHub la présence de `.github/workflows/build-android.yml`, `package.json`, `package-lock.json`, `src/`, `public/`, `tests/`, `scripts/`, `index.html`, `capacitor.config.ts` et des configurations Vite, TypeScript, Tailwind et PostCSS. Le dossier `android/` est régénéré. Ne publiez pas de clé, de sauvegarde, de fichier `.env`, de dossier `dist/` ou de `node_modules/`.
3. Le workflow doit être sur la branche par défaut pour afficher le bouton de lancement manuel. Dans **Settings → Actions → General**, vérifiez que les actions nécessaires sont autorisées. Sur un dépôt privé, surveillez les minutes de build disponibles.

## 2. Obtenir le premier APK

1. Ouvrez **Actions → Build Android APK → Run workflow**. Sélectionnez la branche contenant vos dernières modifications.
2. Choisissez **debug**. Laissez les deux champs facultatifs vides pour reprendre les numéros de `package.json`. Confirmez avec **Run workflow**.
3. Ouvrez l’exécution et attendez la coche verte. Le serveur utilise Node 24, Java 21, le SDK 37, `npm ci`, les tests, le build Web, la génération Capacitor et Gradle. [Lancement manuel sur GitHub](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).
4. Sur le téléphone, ouvrez la même page dans un navigateur connecté à GitHub. Dans **Summary → Artifacts**, téléchargez **TerraCity-v0.8.0-debug**. Décompressez l’archive ZIP puis ouvrez `TerraCity-v0.8.0-debug.apk` dans Fichiers. [Télécharger un artefact](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts).
5. Si Android demande l’autorisation d’installer depuis cette source, vérifiez qu’il s’agit de votre propre build. Autorisez temporairement l’application qui ouvre le fichier, puis retirez cette autorisation après installation. Gardez les protections Android actives.

Un push sur **main** produit le debug. Si votre branche par défaut se nomme **master**, lancez le workflow manuellement sur cette branche ou utilisez **main** pour le déclenchement automatique. Un tag **v0.8.0**, par exemple, déclenche aussi la release. Les versions debug utilisent les annonces de test. Leur clé temporaire peut changer d’un runner à l’autre. Pour garder une partie au fil des mises à jour, passez tôt à une release signée avec votre clé stable.

## 3. Créer votre clé une seule fois sans installation sur PC

Pour une application déjà distribuée, récupérez sa clé existante. Pour une première distribution, utilisez un terminal privé avec un JDK, par exemple un espace personnel GitHub Codespaces. Vérifiez que vous êtes seul à y avoir accès. Dans le terminal Linux, exécutez cette commande puis saisissez un mot de passe robuste et les informations demandées.

```bash
keytool -genkeypair -v -keystore "$HOME/terracity.jks" -storetype JKS -alias terracity -keyalg RSA -keysize 3072 -validity 10000
```

Conservez l’alias **terracity**, le mot de passe du fichier et celui de la clé dans un gestionnaire de mots de passe. Si vous avez choisi le même mot de passe pour les deux, il faudra le renseigner deux fois. [Signature des applications Android](https://developer.android.com/studio/publish/app-signing).

1. Téléchargez le fichier `terracity.jks` depuis votre dossier personnel avec la commande **Download** de l’explorateur de fichiers de Codespaces. Gardez deux copies privées chiffrées, hors du dépôt. Vérifiez-les avant de supprimer l’espace temporaire.
2. Dans le terminal, exécutez `base64 -w 0 "$HOME/terracity.jks" > "$HOME/terracity.b64"`. Ouvrez le fichier obtenu dans l’espace privé pour copier sa ligne entière, sans l’afficher dans les journaux de CI. Base64 est réversible. Protégez ce fichier comme la clé.
3. Dans **Settings → Secrets and variables → Actions → New repository secret**, créez séparément les quatre secrets suivants.

| Nom | Valeur |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | Contenu complet du fichier .b64 |
| `KEYSTORE_PASSWORD` | Mot de passe du fichier .jks |
| `KEY_ALIAS` | terracity, ou l’alias existant |
| `KEY_PASSWORD` | Mot de passe de la clé |

4. Supprimez les copies de travail temporaires après sauvegarde. Limitez les droits de modification du workflow et ne lancez une release que sur du code vérifié.
5. Relancez en mode **release**. Le workflow dépose le debug, reconstruit avec les identifiants AdMob configurés, lance `assembleRelease`, aligne puis signe et vérifie l’APK. Téléchargez **TerraCity-v0.8.0-release**. Si un secret de signature manque, l’étape de signature échoue et seul le debug reste disponible. Consultez [le guide AdMob](ADMOB_SETUP_GUIDE.md) pour les annonces.

## 4. Mettre à jour sans perdre la ville

1. Sur l’ancienne version, ouvrez **Sauvegarde & transfert**. Téléchargez le fichier `.terracity.json` ou copiez le code. Stockez-le hors de l’application. Sur Android, choisissez une destination dans la feuille de partage. Testez l’aperçu via **Fichier JSON** ou collez le code puis touchez **Vérifier**. Annulez pour conserver la partie en cours.
2. Conservez `com.terracity.idle`, la clé de signature et l’origine WebView. Augmentez **versionCode** à chaque version distribuée. Pour un build ponctuel, vous pouvez saisir la version sans v et son code dans le formulaire. Pour un changement durable, modifiez `version` et `versionCode` dans `package.json` et actualisez le lockfile avec `npm install --package-lock-only`. Le script Android injecte ces deux valeurs. Exemple de calendrier si aucun autre correctif n’est intercalé.

| Version | Code | Contenu |
|---|---|---|
| 0.8.0 | 8 | Terre |
| 0.8.1 | 9 | Correctifs |
| 0.9.0 | 10 | LunaBase, après implémentation |
| 1.0.0 | 11 | Mars Prime, après implémentation |

3. Changer le numéro seul ne débloque aucune planète. Pour une évolution, étendez `worldsRegistry.ts`, conservez `worlds.earth` et le profil partagé, ajoutez une migration dans `engine/transfer.ts` et conservez le validateur et la vérification des signatures des versions précédentes. Le schéma de transfert 1 valide la structure des données indépendamment du numéro de publication, y compris les fichiers 0.8.x. La sauvegarde locale signée garde sa clé v5. Testez les anciens fichiers, les paliers, le portefeuille et la reprise avant publication.
4. Installez la nouvelle release par-dessus l’ancienne. Si le téléphone refuse, vérifiez le certificat et le code Android. Une version debug et une release n’ont généralement pas la même clé. Ne désinstallez rien avant d’avoir une sauvegarde externe vérifiée. Après une installation neuve, confirmez **Remplacer** uniquement après contrôle de la ville, du montant, des actions et des pièces. Cette action remplace le portefeuille également.
5. Les contrôles locaux détectent la corruption et les changements simples. Ils ne constituent pas une autorité de confiance face à une application modifiée. Les missions suivent les jours UTC et les semaines du lundi au dimanche. Le script de génération installe aussi le module local TerraClock. Sur Android il compare l’heure au temps écoulé depuis le démarrage, veille comprise. Après un redémarrage du téléphone, une avance plausible reste difficile à distinguer d’une absence sans référence distante. En cas d’alerte, rétablissez l’heure automatique du téléphone.
