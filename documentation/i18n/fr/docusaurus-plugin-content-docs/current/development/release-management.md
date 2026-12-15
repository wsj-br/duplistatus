# Gestion des versions {/* #release-management */}

## Versionnage (Semantic Versioning) {/* #versioning-semantic-versioning */}

Le projet suit le versionnage sémantique (SemVer) avec le format `MAJOR.MINOR.PATCH` :

- Version **MAJOR** (x.0.0) : Quand vous apportez des modifications incompatibles à l'API
- Version **MINOR** (0.x.0) : Quand vous ajoutez des fonctionnalités de manière rétrocompatible
- Version **PATCH** (0.0.x) : Quand vous effectuez des corrections de bugs rétrocompatibles

## Liste de contrôle avant publication {/* #pre-release-checklist */}

Avant de publier une nouvelle version, assurez-vous d'avoir terminé les étapes suivantes :

- [ ] Tout les changements sont validés (commit) et poussés vers la branche `vMAJOR.MINOR.x`.
- [ ] Le numéro de version est mis à jour dans `package.json` (utilisez `scripts/update-version.sh` pour le synchroniser entre les fichiers).
- [ ] Tous les tests réussissent (en mode devel, local, docker et podman). 
- [ ] Démarrez un conteneur Docker avec `pnpm docker:up` et exécutez `scripts/compare-versions.sh` pour vérifier la cohérence de la version entre l'environnement de développement et le conteneur Docker (nécessite que le conteneur Docker soit en cours d'exécution). Ce script compare les versions de SQLite uniquement par version majeure (par exemple, 3.45.1 et 3.51.1 sont considérées comme compatibles), et compare exactement les versions de Node, npm et duplistatus.
- [ ] La documentation est à jour, mettez à jour les captures d'écran (utilisez `pnpm take-screenshots`)
- [ ] Les notes de version sont préparées dans `documentation/docs/release-notes/VERSION.md`.
- [ ] Exécutez `pnpm release:github:dry` pour actualiser `README.md`, `README_dockerhub.md` et `RELEASE_NOTES_github_VERSION.md` depuis `documentation/docs/intro.md`. Validez `README.md` s'il change, puis exécutez à nouveau la simulation (dry-run) jusqu'à ce que l'arborescence de travail reste propre.

## Aperçu du processus de publication {/* #release-process-overview */}

Le processus de publication recommandé utilise les **GitHub Pull Requests and Releases** (voir ci-dessous). Cela offre une meilleure visibilité, des capacités de révision et déclenche automatiquement les builds d'images Docker. La méthode en ligne de commande est disponible comme alternative.

## Méthode 1 : GitHub Pull Request and Release (Recommandé) {/* #method-1-github-pull-request-and-release-recommended */}

C'est la méthode privilégiée car elle offre une meilleure traçabilité et déclenche automatiquement les builds Docker.

### Étape 1 : Créer une Pull Request {/* #step-1-create-pull-request */}

1. Accédez au [dépôt duplistatus](https://github.com/wsj-br/duplistatus) sur GitHub.
2. Cliquez sur l'onglet **"Pull requests"**.
3. Cliquez sur **"New pull request."**
4. Définissez la **base branch** sur `master` et la **compare branch** sur `vMAJOR.MINOR.x`.
5. Examinez l'aperçu des changements pour vous assurer que tout semble correct.
6. Cliquez sur **"Create pull request."**
7. Ajouter un Titre descriptif (par exemple, "Release v1.2.0") et une Description résumant les changements.
8. Cliquez à nouveau sur **"Create pull request"**.

### Étape 2 : Fusionner la Pull Request {/* #step-2-merge-the-pull-request */}

Après avoir examiné la pull request :

1. S'il n'y a pas de conflits, cliquez sur le bouton vert **"Merge pull request"**.
2. Choisissez votre stratégie de fusion (généralement "Create a merge commit").
3. Confirmez la fusion.

### Étape 3 : Créer une GitHub Release {/* #step-3-create-github-release */}

Une fois la fusion terminée, créez une release GitHub :

1. Accédez au [dépôt duplistatus](https://github.com/wsj-br/duplistatus) sur GitHub.
2. Allez dans la section **"Releases"** (ou cliquez sur "Releases" dans la barre latérale droite).
3. Cliquez sur **"Draft a new release."**
4. Dans le champ **"Choose a tag"**, saisissez votre nouveau numéro de version au format `vMAJOR.MINOR.PATCH` (par ex. `v1.2.0`). Cela créera une nouvelle balise.
5. Sélectionnez `master` comme branche Cible.
6. Ajoutez un **Titre** de version (par ex. "Release v1.2.0").
7. Ajoutez une **Description** documentant les changements dans cette version. Vous pouvez :
   - Copier le contenu de `RELEASE_NOTES_github_VERSION.md` (généré par `scripts/generate-readme-from-intro.sh`)
   - Ou référencer les notes de version depuis `documentation/docs/release-notes/` (notez cependant que les liens Relatif ne fonctionneront pas dans les releases GitHub)
8. Cliquez sur **"Publish release."**

**Ce qui se passe automatiquement :**
- Une nouvelle balise Git est créée
- Le workflow "Build and Publish Docker Image" est déclenché
- Les images Docker sont générées pour les architectures AMD64 et ARM64
- Les images sont envoyées vers :
  - Docker Hub : `wsjbr/duplistatus:VERSION` et `wsjbr/duplistatus:latest` (s'il s'agit de la dernière version)
  - GitHub Container Registry : `ghcr.io/wsj-br/duplistatus:VERSION` et `ghcr.io/wsj-br/duplistatus:latest` (s'il s'agit de la dernière version)

## Méthode 2 : Ligne de commande (Alternative) {/* #method-2-command-line-alternative */}

Depuis le commit qui doit être publié (généralement `master`, déjà envoyé), avec une arborescence de travail propre et `documentation/docs/release-notes/VERSION.md` en place :

```bash
pnpm release:github:dry   # regenerate README.md and GitHub notes; stop if tracked files changed
pnpm release:github       # refresh GitHub notes only, tag vVERSION at HEAD, publish the release, and deploy the docs
```

`pnpm release:github:dry` exécute `scripts/generate-readme-from-intro.sh`. Cela réécrit `README.md` et `RELEASE_NOTES_github_VERSION.md` ignoré par git (liens absolus pour le corps de la release GitHub). Si des fichiers suivis sont modifiés, le test à blanc (dry-run) s'arrête afin que vous puissiez les valider — généralement le badge de version dans `README.md` — et relancer le test à blanc.

`pnpm release:github` ne réécrit pas `README.md`. Il actualise uniquement le fichier de notes ignoré par git, marque `vVERSION` au niveau de HEAD, et publie la release. La publication lance le workflow d'image Docker. Le script exécute ensuite `pnpm run deploy` dans `documentation/` pour démarrer le workflow GitHub Actions **Deploy documentation**, qui génère le site Docusaurus et le publie sur GitHub Pages. Si la balise `vVERSION` ou cette release GitHub existe déjà, le script les supprime et recrée la balise au niveau du HEAD Actuel. Passez `--verify-clean=false` pour ignorer les vérifications d'arborescence propre.

Les étapes ci-dessous correspondent aux mêmes opérations effectuées manuellement.

### Step 1 : Mettre à jour la branche master locale {/* #step-1-update-local-master-branch */}

Assurez-vous que votre branche locale `master` est à jour :

```bash
# Checkout the master branch
git checkout master

# Pull the latest changes from the remote repository
git pull origin master
```

### Step 2 : Fusionner la branche de développement {/* #step-2-merge-development-branch */}

Fusionnez la branche `vMAJOR.MINOR.x` dans `master` :

```bash
# Merge the vMAJOR.MINOR.x branch into master
git merge vMAJOR.MINOR.x
```

S'il y a des **conflits de fusion**, résolvez-les manuellement :
1. Modifier les fichiers en conflit
2. Indexer les fichiers résolus : `git add <file>`
3. Terminer la fusion : `git commit`

### Step 3 : Marquer la version {/* #step-3-tag-the-release */}

Créez une balise annotée pour la nouvelle version :

```bash
# Create an annotated tag for the new version
git tag -a vMAJOR.MINOR.PATCH -m "Release vMAJOR.MINOR.PATCH - Brief description"
```

L'option `-a` crée une balise annotée (recommandé pour les versions), et l'option `-m` ajoute un message.

### Step 4 : Envoyer vers GitHub {/* #step-4-push-to-github */}

Envoyez à la fois la branche `master` mise à jour et la nouvelle balise :

```bash
# Push the updated master branch
git push origin master

# Push the new tag
git push origin vMAJOR.MINOR.PATCH
```

Alternativement, envoyez toutes les balises en une fois : `git push --tags`

### Étape 5 : Créer une release GitHub {/* #step-5-create-github-release */}

Après avoir envoyé le tag, créez une release GitHub (voir Méthode 1, Étape 3) pour déclencher le workflow de build Docker.

## Build manuel de l'image Docker {/* #manual-docker-image-build */}

Pour déclencher manuellement le workflow de build de l'image Docker sans créer de release :

1. Accédez au [dépôt duplistatus](https://github.com/wsj-br/duplistatus) sur GitHub.
2. Cliquez sur l'onglet **"Actions"**.
3. Sélectionnez le workflow **"Build and Publish Docker Image"**.
4. Cliquez sur **"Run workflow"**.
5. Sélectionnez la branche à partir de laquelle effectuer le build (généralement `master`).
6. Cliquez à nouveau sur **"Run workflow"**.

**Remarque :** Les builds manuels ne tagueront pas automatiquement les images comme `latest` à moins que le workflow ne détermine qu'il s'agit de la dernière version.

## Publication de la documentation {/* #releasing-documentation */}

La documentation est hébergée sur [GitHub Pages](https://wsj-br.github.io/duplistatus/). `pnpm release:github` la déploie après la publication de la release GitHub. Pour mettre à jour le site entre les versions de l'application, suivez ces étapes :

### Prérequis {/* #prerequisites */}

1. Authentifiez l'interface de ligne de commande GitHub (`gh auth login`) afin qu'elle puisse démarrer les workflows.
2. Dans les **Paramètres → Pages** du dépôt, définissez **Source** sur **GitHub Actions** (et non Deploy from a branch).

### Déployer la documentation {/* #deploy-documentation */}

1. Accédez au répertoire `documentation` :

```bash
cd documentation
```

2. Assurez-vous que toutes les modifications apportées à la documentation sont validées et envoyées sur `master`.

3. Générez et déployez la documentation :

```bash
pnpm run deploy
```

Cette commande va :
- Démarrer le workflow **Deploy documentation** sur `master`
- Générer le site Docusaurus sur Node 24
- Le publier sur GitHub Pages à l'adresse [https://wsj-br.github.io/duplistatus/](https://wsj-br.github.io/duplistatus/)

### Quand déployer la documentation {/* #when-to-deploy-documentation */}

Déployez les mises à jour de la documentation :
- Après avoir fusionné les modifications de la documentation sur `master`
- Lors de la publication d'une nouvelle Version (si la documentation a été mise à jour)
- Après des améliorations significatives de la documentation

**Remarque :** Le déploiement de la documentation est indépendant des versions de l'application. Vous pouvez déployer la documentation plusieurs fois entre les versions de l'application.

### Préparation des notes de version pour GitHub {/* #preparing-release-notes-for-github */}

Le script `generate-readme-from-intro.sh` génère automatiquement les notes de version GitHub lors de son exécution. Il lit les notes de version depuis `documentation/docs/release-notes/VERSION.md` (où VERSION est extraite de `package.json`) et crée `RELEASE_NOTES_github_VERSION.md` à la racine du projet.

**Exemple :**

```bash
# This will generate README.md, README_dockerhub.md, and RELEASE_NOTES_github_VERSION.md
./scripts/generate-readme-from-intro.sh
```

Le fichier de notes de version généré peut être copié et collé directement dans la description de la version GitHub. Tous les liens et images fonctionneront correctement dans le contexte de la version GitHub.

**Remarque :** Le fichier généré est temporaire et peut être supprimé après la création de la version GitHub. Il est recommandé d'Ajouter `RELEASE_NOTES_github_*.md` à `.gitignore` si vous ne souhaitez pas valider ces Fichiers.

### Mettre à jour README.md {/* #update-readmemd */}

Si vous avez apporté des modifications à `documentation/docs/intro.md`, régénérez le `README.md` du dépôt. Avant une version GitHub, `pnpm release:github:dry` exécute le même script et réécrit également `RELEASE_NOTES_github_VERSION.md` :

```bash
./scripts/generate-readme-from-intro.sh
# or, as the release preflight:
pnpm release:github:dry
```

Ce script :
- Extrait la Version de `package.json`
- Génère `README.md` à partir de `documentation/docs/intro.md` (convertit les admonitions Docusaurus en alertes de style GitHub, convertit les liens et les images)
- Crée `README_dockerhub.md` pour Docker Hub (avec un formatage compatible Docker Hub)
- Génère `RELEASE_NOTES_github_VERSION.md` à partir de `documentation/docs/release-notes/VERSION.md` (convertit les liens et les images en URL absolues)
- Met à jour la table des matières en utilisant `doctoc`

Validez et poussez le `README.md` mis à jour avec votre version.
