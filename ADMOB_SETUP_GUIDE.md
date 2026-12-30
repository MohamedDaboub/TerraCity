# Configurer Google AdMob pour TerraCity Idle

## 1. Essayer sans compte publicitaire

Lancez le workflow en mode **debug**. Sur Android il utilise les [annonces de démonstration de Google](https://developers.google.com/admob/android/test-ads). Le navigateur simule les annonces, y compris dans l’aperçu du build. Vous pouvez donc tester les récompenses sans trafic publicitaire réel.

## 2. Créer le compte et l’application

1. Ouvrez [AdMob](https://admob.google.com/), connectez-vous avec votre compte Google et suivez l’inscription. Vérifiez le pays de paiement, le fuseau horaire et la devise avant de confirmer.
2. Dans **Applications → Ajouter une application**, sélectionnez **Android**. Si TerraCity est encore en développement, indiquez qu’elle ne figure pas encore sur un store.
3. Nommez-la **TerraCity Idle**. Le nom de package du projet est `com.terracity.idle`. Une fois l’application publiée, associez sa fiche Google Play à ce même enregistrement et suivez les vérifications demandées dans la console, notamment app-ads.txt si demandé. Voir [Configurer une application](https://support.google.com/admob/answer/9989980?hl=fr).
4. Dans les paramètres de l’application, copiez son **ID d’application**. Il contient un tilde `~`. Le script Android l’écrit dans la balise `com.google.android.gms.ads.APPLICATION_ID` du manifeste.

## 3. Créer les trois blocs

Ouvrez **Applications → TerraCity Idle → Blocs d’annonces → Ajouter un bloc d’annonces**. Choisissez un format, donnez-lui un nom et créez le bloc. Répétez pour les trois lignes du tableau. Copiez chaque ID, reconnaissable à sa barre oblique `/`. [Retrouver les identifiants dans AdMob](https://support.google.com/admob/answer/7356431?hl=fr).

| Format | Nom proposé | Utilisation | Secret GitHub |
|---|---|---|---|
| Application | TerraCity Idle | Manifeste Android | `ADMOB_ANDROID_APP_ID` |
| Bannière | Hub | Bas du sélecteur de mondes, espace réservé | `VITE_ADMOB_BANNER_ID` |
| Interstitiel | Voyage | Changement de région, délai de 3 minutes entre pauses publicitaires | `VITE_ADMOB_INTERSTITIAL_ID` |
| Avec récompense | Bonus | Vidéo à la demande, quantité de récompense positive, par exemple 1 | `VITE_ADMOB_REWARDED_ID` |

Le jeu calcule la récompense du placement après le signal de réussite du SDK. Essayez le boost ×2 pendant deux heures, le doublement des revenus hors ligne, l’investisseur VIP, le coffre toutes les 30 minutes, la recharge d’un manager et les actions supplémentaires de prestige (+25 %). La boutique réutilise la vidéo pour le bonus quotidien et le saut de 30 minutes. Une fermeture anticipée ne doit rien créditer.

## 4. Configurer les identifiants

### Sur GitHub

1. Dans le dépôt, ouvrez **Settings → Secrets and variables → Actions → New repository secret**.
2. Copiez un nom exact du tableau, puis collez l’identifiant correspondant seul, sans espaces ni guillemets. Cliquez sur **Add secret**. Répétez quatre fois.
3. Le workflow transmet les valeurs à la construction en mode **original** pour `com.terracity.idle`. Le mode **release** de TerraCity Stable reste en annonces de test. Sans App ID, tous les formats restent en test. Avec App ID réel, un bloc vide reste en test. Un ID mal formé ou associé à un autre compte provoque un échec explicite.
4. Si vous modifiez un ID, relancez un build. Les secrets ne modifient pas un APK déjà téléchargé. [Aide GitHub sur les secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets).

### En local, facultatif

Copiez `.env.example` dans un fichier nommé `.env` à la racine. Renseignez les mêmes quatre valeurs après les signes égal. Gardez `VITE_ENABLE_DEV_TOOLS=false`. Laissez les valeurs vides pour les essais. Le script `npm run android:sync` reconstruit le site puis prépare le projet natif. Aucun SDK local n’est nécessaire pour le parcours GitHub.

Ne publiez ni `.env` ni le manifeste généré. Les identifiants sont intégrés dans l’APK et peuvent y être lus. N’utilisez jamais de variable VITE pour un secret de signature, un mot de passe ou une clé privée.

## 5. Consentement des utilisateurs européens

1. Dans **Confidentialité et messages**, ouvrez **Réglementations européennes** et créez un message pour les applications.
2. Sélectionnez TerraCity Idle, renseignez l’URL publique de votre politique de confidentialité et choisissez le français et les autres langues utiles.
3. Configurez les choix de consentement, de refus et de gestion, vérifiez les partenaires et les finalités, puis prévisualisez et publiez le message. Prévoyez la CMP certifiée et les messages requis pour les territoires où vous diffusez des annonces. Vérifiez votre propre configuration avec [le guide UMP de Google](https://developers.google.com/admob/android/privacy).
4. Testez sur Android. Au lancement, le jeu actualise les informations UMP, affiche le formulaire lorsque nécessaire puis attend `canRequestAds` avant d’initialiser les annonces. Sans autorisation de requête, le jeu continue sans publicité. **Paramètres → Gérer mes préférences de pubs (RGPD)** permet de rouvrir les choix lorsqu’ils sont proposés par UMP. En simulation web, ce bouton explique que les annonces sont simulées.

## 6. Avant diffusion

- Ne cliquez jamais sur vos propres annonces réelles, ne demandez à personne de le faire et ne générez pas artificiellement des impressions. Utilisez les ID de test ou un appareil déclaré comme appareil de test dans AdMob.
- Testez le refus, la perte de connexion, la fermeture d’une vidéo avant la fin et le retour en jeu. Vérifiez que la bannière ne recouvre aucune commande et disparaît à la sortie du Hub.
- Contrôlez les quatre identifiants et l’état de validation de l’application dans AdMob avant de distribuer une release monétisée. L’intégration du SDK seule ne garantit ni diffusion ni conformité réglementaire.
