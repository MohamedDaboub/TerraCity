# TerraCity Stable sur Android

## Première installation depuis un ancien APK de test

Les anciens APK de test utilisaient une clé temporaire. Installez **TerraCity Stable** à côté de **TerraCity Idle**. Les deux applications ont des espaces de stockage séparés.

1. Dans l’ancien jeu, ouvrez **Sauvegarde & transfert** et choisissez **Copier le code de sauvegarde**. Conservez aussi une copie du fichier JSON hors de l’application.
2. Téléchargez le fichier `TerraCity-v0.8.0-release.apk` depuis [GitHub Releases](https://github.com/MohamedDaboub/TerraCity/releases). Installez-le puis ouvrez **TerraCity Stable**.
3. Dans **Sauvegarde & transfert**, collez le code et choisissez **Vérifier**. Vérifiez la ville et le budget avant de confirmer **Remplacer** dans la nouvelle application. Gardez l’ancienne partie jusqu’à vérification.

## Mises à jour

Installez les prochains APK **release** directement sur TerraCity Stable. Gardez les données de l’application. Une exportation régulière reste utile en cas de perte du téléphone.

### Fichiers signés à partir de la 0.8.3.1

- L’APK Stable sert à installer le jeu directement sur Android.
- L’AAB Stable est destiné à Play Console. Il utilise le même identifiant `com.terracity.idle.stable` et la même clé de dépôt que celle qui signe l’APK. Le workflow vérifie les signatures avant publication sur GitHub. Il ne publie rien sur Google Play. Les annonces de Stable restent en mode test.
- Pour une correction à quatre composantes, utilisez par exemple `npm run publier -- 0.8.3.1`. Le projet stocke `0.8.3-patch.1` pour npm et présente `0.8.3.1` dans le jeu, les sauvegardes, Gradle et la release.

### Publier une mise à jour

Enregistrez les modifications du jeu dans un commit puis exécutez par exemple `npm run publier -- 0.8.1` dans le projet. La commande vérifie la branche distante et le répertoire de travail, met à jour package.json et son fichier de verrouillage, crée le commit de version et pousse HEAD vers main. Pour une nouvelle version, remplacez le numéro, par exemple par 0.8.2.

Chaque push sur main déclenche les tests, la compilation, la vérification de signature et la publication de l’APK et de l’AAB dans GitHub Releases. Le premier push d’une version crée le tag vX.Y.Z. Un autre commit avec le même numéro utilise vX.Y.Z-build.N pour préserver la première publication. Un lancement manuel produit seulement un artefact dans Actions. Le code Android vaut 8 + le numéro croissant du workflow. Ne supprimez pas cet historique. Les versions Stable s’installent directement sur la précédente.

- **release** installe TerraCity Stable (`com.terracity.idle.stable`) avec les annonces de test.
- **original** conserve l’identifiant AdMob historique (`com.terracity.idle`) et utilise les identifiants publicitaires configurés. Il ne peut pas remplacer les anciens APK debug signés avec une autre clé.
- **debug** est réservé au développement (`com.terracity.idle.dev`). Sa clé temporaire n’est pas utilisée pour la diffusion.

## Signature permanente

Le dépôt privé utilise les secrets Actions ANDROID_KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS et KEY_PASSWORD. La compilation vérifie la signature, l’identité et le code Android avant publication. Empreinte SHA-256 du certificat public de release :

`a37b80277094c21467a904d63d584f371fc1b5753d8fcaedfa0e31e446e41d59`

Conservez la clé PKCS12 et son mot de passe dans une sauvegarde privée indépendante. Le mot de passe local protégé par Windows DPAPI dépend du compte Windows d’origine. Conservez une copie sécurisée indépendante avant tout changement de PC. GitHub Secrets ne permet pas de relire la clé. Ne régénérez pas la clé, ne la publiez jamais et limitez l’accès en écriture aux workflows.

[Signature des applications Android](https://developer.android.com/studio/publish/app-signing)
