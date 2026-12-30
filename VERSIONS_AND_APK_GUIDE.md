# TerraCity Stable sur Android

## Première installation depuis un ancien APK de test

Les anciens APK de test utilisaient une clé temporaire. Installez **TerraCity Stable** à côté de **TerraCity Idle**. Les deux applications ont des espaces de stockage séparés.

1. Dans l’ancien jeu, ouvrez **Sauvegarde & transfert** et choisissez **Copier le code de sauvegarde**. Conservez aussi une copie du fichier JSON hors de l’application.
2. Téléchargez le fichier `TerraCity-v0.8.0-release.apk` depuis [GitHub Releases](https://github.com/MohamedDaboub/TerraCity/releases). Installez-le puis ouvrez **TerraCity Stable**.
3. Dans **Sauvegarde & transfert**, collez le code et choisissez **Vérifier**. Vérifiez la ville et le budget avant de confirmer **Remplacer** dans la nouvelle application. Gardez l’ancienne partie jusqu’à vérification.

## Mises à jour

Installez les prochains APK **release** directement sur TerraCity Stable. Gardez les données de l’application. Une exportation régulière reste utile en cas de perte du téléphone.

Chaque push sur main et chaque tag v* produit une release signée dans **Actions → Build Android APK**. Pour une compilation manuelle, sélectionnez **release**. Téléchargez l’artefact, extrayez l’APK puis joignez-le au tag correspondant dans GitHub Releases. Le nom de version vient du tag, du champ facultatif ou de package.json. Le code Android vaut 8 + le numéro croissant du workflow. Pour une nouvelle mise à jour, démarrez une nouvelle exécution. Conservez le workflow et sa numérotation.

- **release** installe TerraCity Stable (`com.terracity.idle.stable`) avec les annonces de test.
- **original** conserve l’identifiant AdMob historique (`com.terracity.idle`) et utilise les identifiants publicitaires configurés. Il ne peut pas remplacer les anciens APK debug signés avec une autre clé.
- **debug** est réservé au développement (`com.terracity.idle.dev`). Sa clé temporaire n’est pas utilisée pour la diffusion.

## Signature permanente

Le dépôt privé utilise les secrets Actions ANDROID_KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS et KEY_PASSWORD. La compilation vérifie la signature, l’identité et le code Android avant publication. Empreinte SHA-256 du certificat public de release :

`a37b80277094c21467a904d63d584f371fc1b5753d8fcaedfa0e31e446e41d59`

Conservez la clé PKCS12 et son mot de passe dans une sauvegarde privée indépendante. Le mot de passe local protégé par Windows DPAPI dépend du compte Windows d’origine. Conservez une copie sécurisée indépendante avant tout changement de PC. GitHub Secrets ne permet pas de relire la clé. Ne régénérez pas la clé, ne la publiez jamais et limitez l’accès en écriture aux workflows.

[Signature des applications Android](https://developer.android.com/studio/publish/app-signing)
