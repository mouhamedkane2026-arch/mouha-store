# MOUHA GAMING STORE : guide
Éditeur : MOUHA GAMING PROD. Créateur : MOUHAMED KANE.
Tout se fait depuis le téléphone, avec Chrome. Une étape à la fois.

## Étape 1 : la base de données (Supabase, gratuit)
1. Ouvrez supabase.com, touchez "Start your project" et créez un compte.
2. Touchez "New project". Nom : mouha-store. Créez un mot de passe et gardez-le. Choisissez le plan gratuit et une région d'Europe.
3. Ouvrez "SQL Editor", collez tout le contenu de supabase.sql, puis touchez "Run".
4. Ouvrez "Authentication" > "Users" > "Add user" > "Create new user". Mettez votre e-mail et un mot de passe long. Cochez la confirmation automatique.
5. Retournez dans "SQL Editor", remplacez l'e-mail puis "Run" :
   insert into public.admins select id from auth.users where email = 'VOTRE_EMAIL';
6. Dans les réglages de connexion (Authentication), désactivez "Allow new users to sign up".

## Étape 2 : relier l'application
1. Dans Supabase, copiez le "Project URL" (bouton "Connect") et la clé "publishable" (Settings > API Keys).
2. Collez-les dans config.js, entre les guillemets. N'utilisez jamais la clé "secret".

## Étape 3 : publier gratuitement (GitHub Pages)
1. Créez un compte sur github.com.
2. Créez un dépôt PUBLIC nommé mouha-store.
3. "Add file" > "Upload files" : envoyez tous les fichiers (décompressés), puis "Commit changes".
4. "Settings" > "Pages" > branche "main", dossier "/ (root)" > "Save".
5. Après quelques minutes : https://VOTRENOM.github.io/mouha-store/

## Étape 4 : obtenir l'APK
1. Ouvrez pwabuilder.com et collez l'adresse de votre boutique.
2. "Package for stores" > "Android" > "Generate Package".
3. Gardez précieusement le fichier de signature et son mot de passe : ils servent aux mises à jour.
4. Installez le fichier .apk du dossier téléchargé.
Sans APK : dans Chrome, menu (3 points) > "Installer l'application". Sur iPhone : Safari > Partager > "Sur l'écran d'accueil".

## Ajouter un jeu
1. Envoyez le fichier sur MediaFire et copiez son lien.
2. Dans la boutique : "Admin" > connexion > "+ Ajouter un jeu".
3. Nom, catégorie, version, taille, description, affiche, captures.
4. Un bloc par fichier : APK, OBB, DATA, ISO (PPSSPP) ou STORE (iPhone : lien App Store ou TestFlight uniquement).
5. Cochez le droit de distribution, puis "Publier".
Ne publiez que vos jeux, des jeux libres ou des jeux dont l'auteur vous autorise la distribution, MOD compris.

## Limites gratuites (à revérifier sur les sites)
- Supabase : 500 Mo de base, 1 Go d'images, 5 Go de trafic par mois ; le projet est mis en pause après environ une semaine sans activité (on le relance depuis le tableau de bord).
- Images : 2 Mo maximum chacune dans cette application.
- Les gros fichiers de jeux restent sur MediaFire, avec ses publicités et ses propres règles.
- Le wolof est à relire par vos soins.
