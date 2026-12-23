# Comment j'ai construit cette application en utilisant des outils d'IA {/* #how-i-build-this-application-using-ai-tools */}

# Motivation {/* #motivation */}

J'ai commencé à utiliser duplicati comme outil de sauvegarde pour mes serveurs domestiques. J'ai essayé le [tableau de bord duplicati](https://app.duplicati.com/) officiel et [duplicati Monitoring](https://www.duplicati-monitoring.com/), mais j'avais deux exigences principales : (1) auto-hébergé ; et (2) une API exposée pour l'intégration avec [Homepage](https://gethomepage.dev/), car je l'utilise pour la page d'accueil de mon labo domestique.

J'ai également essayé de me connecter directement à chaque serveur duplicati sur le réseau, mais la méthode d'authentification n'était pas compatible avec Homepage (ou je n'ai pas réussi à la configurer correctement).

Comme j'expérimentais aussi avec des outils de code basés sur l'IA, j'ai décidé d'essayer d'utiliser l'IA pour construire cet outil. Voici le processus que j'ai suivi...

# Outils utilisés {/* #tools-used */}

1. Pour l'interface utilisateur : [Google's Firebase Studio](https://firebase.studio/)
2. Pour l'implémentation : Cursor (https://www.cursor.com/)

:::note
J'ai utilisé Firebase pour l'interface utilisateur, mais vous pouvez également utiliser [v0.app](https://v0.app/) ou tout autre outil pour générer le prototype. J'ai utilisé Cursor pour générer l'implémentation, mais vous pouvez utiliser d'autres outils, comme VS Code/Copilot, Windsurf, ...
:::

# Interface utilisateur {/* #ui */}

J'ai créé un nouveau projet dans [Firebase Studio](https://studio.firebase.google.com/) et j'ai utilisé ce prompt dans la fonctionnalité "Prototype an app with AI" :

> Une application de tableau de bord web utilisant tailwind/react pour consolider dans une base de données sqllite3 le résultat de sauvegarde envoyé par la solution de sauvegarde duplicati en utilisant l'option --send-http-url (format JSON) de plusieurs machines, garder une trace de l'état de la sauvegarde, de la taille, des tailles téléchargées.
> 
> La première page du tableau de bord doit comporter un tableau avec la Dernière sauvegarde de chaque machine, incluant le nom de la machine, le Nombre de sauvegardes stockées dans la base de données, l'État de la dernière sauvegarde, la Durée (hh:mm:ss), le Nombre d'avertissements et d'erreurs.
> 
> En cliquant sur une ligne de machine, afficher une page de Détails de la machine sélectionnée avec une liste des sauvegardes stockées (paginée), incluant le Nom de la sauvegarde, la Date et l'Heure de la sauvegarde, y compris depuis combien de temps elle a eu lieu, l'état, le Nombre d'avertissements et d'erreurs, le Nombre de Fichiers, la Taille des fichiers, la Taille téléchargée et le Stockage total utilisé. Inclure également dans la page de détails un graphique utilisant Tremor avec l'évolution des champs : Taille téléchargée ; Durée en minutes, Nombre de fichiers examinés, Taille des fichiers examinés. Le graphique doit tracer un champ à la fois, avec un menu déroulant pour sélectionner le champ souhaité à tracer. De plus, le graphique doit présenter toutes les sauvegardes stockées dans la base de données, pas seulement celles affichées dans le tableau paginé.
> 
> L'application doit exposer un point de terminaison d'API pour recevoir le POST du serveur duplicati et un autre point de terminaison d'API pour récupérer tous les détails de la Dernière sauvegarde d'une machine sous forme de JSON.
> 
> La conception doit être moderne, réactive et inclure des icônes et d'autres aides visuelles pour faciliter la lecture. Le code doit être propre, concis et facile à maintenir. Utilisez des outils modernes comme pnpm pour gérer les dépendances.
> 
> L'application doit avoir un Thème Sombre et Clair sélectionnable.
> 
> La base de données doit stocker ces champs reçus par le JSON de duplicati :

```json
"{ "Data": { "DeletedFiles": 0, "DeletedFolders": 0, "ModifiedFiles": 0, "ExaminedFiles": 15399, "OpenedFiles": 1861, "AddedFiles": 1861, "SizeOfModifiedFiles": 0, "SizeOfAddedFiles": 13450481, "SizeOfExaminedFiles": 11086692615, "SizeOfOpenedFiles": 13450481, "NotProcessedFiles": 0, "AddedFolders": 419, "TooLargeFiles": 0, "FilesWithError": 0, "ModifiedFolders": 0, "ModifiedSymlinks": 0, "AddedSymlinks": 0, "DeletedSymlinks": 0, "PartialBackup": false, "Dryrun": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "EndTime": "2025-04-21T23:46:38.3568274Z", "BeginTime": "2025-04-21T23:45:46.9712217Z", "Duration": "00:00:51.3856057", "WarningsActualLength": 0, "ErrorsActualLength": 0, "BackendStatistics": { "BytesUploaded": 8290314, "BytesDownloaded": 53550393, "KnownFileSize": 9920312634, "LastBackupDate": "2025-04-22T00:45:46+01:00", "BackupListCount": 6, "ReportedQuotaError": false, "ReportedQuotaWarning": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "BeginTime": "2025-04-21T23:45:46.9712252Z", "Duration": "00:00:00", "WarningsActualLength": 0, "ErrorsActualLength": 0 } }, "Extra": { "OperationName": "Backup", "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", "machine-name": "WSJ-SER5", "backup-name": "WSJ-SER5 Local files", "backup-id": "DB-2" } } "
```

cela a généré un App Blueprint, que j'ai ensuite légèrement modifié (comme ci-dessous) avant de cliquer sur **Prototype this App** :

![appblueprint](/img/app-blueprint.png)

J'ai ensuite utilisé ces prompts pour ajuster et affiner la conception et le comportement :

> supprimer le bouton "Voir les détails" de la page d'aperçu du tableau de bord et le lien sur le nom de la machine, si l'utilisateur clique n'importe où sur la ligne, cela affichera la page de détails.

> lors de la présentation des tailles en octets, utilisez une échelle automatique (Ko, Mo, Go, To).

> dans la page de détails, déplacez le graphique après le tableau. Changez la couleur du graphique en barres pour une autre couleur compatible avec les thèmes Clair et Sombre.

> dans la page de détails, réduisez le nombre de lignes pour présenter 5 sauvegardes par page.

> dans l'aperçu du tableau de bord, mettez un résumé en haut avec le nombre de machines dans la base de données, le nombre total de sauvegardes de toutes les machines, la Taille totale téléchargée de toutes les sauvegardes et le Stockage total utilisé par toutes les machines. Incluez des icônes pour faciliter la visualisation.

> veuillez conserver le thème sélectionné par l'utilisateur. Ajoutez également des marges latérales et faites en sorte que l'interface utilisateur utilise 90 % de la largeur disponible.

> dans la carte d'en-tête des détails de la machine, inclure un résumé avec le total des sauvegardes stockées pour cette machine, une statistique de l'état de la sauvegarde, le nombre d'avertissements et d'erreurs de la dernière sauvegarde, la durée moyenne en hh:mm:ss, la taille totale téléchargée de toutes les sauvegardes et la taille de stockage utilisée basée sur les dernières informations de sauvegarde reçues.

> rendre le résumé plus petit et plus compact pour réduire l'espace utilisé.

> lors de la présentation de la Date de la dernière sauvegarde, afficher dans la même cellule, dans une petite police grise, le temps écoulé depuis la sauvegarde (par exemple, x minute ago, x hours ago, x days ago, x weeks ago, x months ago, x years ago).

> dans l'aperçu du tableau de bord, placer la Date de la dernière sauvegarde avant l'État de la dernière sauvegarde

Après avoir itéré sur ces invites, Firebase a généré le prototype comme le montrent les captures d'écran ci-dessous :

![prototype](/img/screen-prototype.png)

![prototype-detail](/img/screen-prototype-detail.png)

:::note
Un point intéressant était que, depuis la première interaction, Firebase Studio a généré des données aléatoires pour remplir les pages/graphiques, faisant fonctionner le prototype comme une application réelle.
:::

Après avoir terminé le prototype initial, j'ai accédé au code source en cliquant sur le bouton `</>` dans l'interface. J'ai ensuite utilisé l'extension Git pour exporter le code et le pousser vers un dépôt privé sur [GitHub](https://www.github.com).

# Backend {/* #backend */}

## Configuration {/* #setup */}

J'ai téléchargé le code depuis GitHub (en utilisant la commande `git clone`) vers un dossier local (dans mon cas, un Raspberry Pi 5 sous Linux) et j'ai installé les dépendances Node.js, npm et pnpm. Voir plus de détails dans [DEVELOPMENT.md](../development/setup.md).

J'ai configuré Cursor pour accéder au dossier de code depuis ma machine Windows en utilisant une connexion SSH.

J'ai copié un échantillon du JSON envoyé par duplicati dans un fichier (voir le document [sample backup report](../api-reference/database-values)), en supprimant certains champs indésirables.

## Implémentation {/* #implementation */}

J'ai utilisé une invite initiale pour commencer l'implémentation, en me concentrant sur la persistance, les correctifs et les nouvelles fonctionnalités. Ce fut un processus long mais très intéressant.

### Utilisation de l'IA pour générer l'invite {/* #using-ai-to-generate-the-prompt */}

J'ai créé un prompt détaillé en utilisant Cursor Chat (mode **Manual**, modèle **Auto**) :

> améliorer ce texte en tant qu'invite pour l'outil cursor ai afin de générer l'implémentation d'un prototype d'application :
> 
> veuillez créer un plan pour générer l'implémentation complète d'un prototype d'application Next.js à partir de cette base de code. Votre implémentation doit analyser minutieusement la base de code fournie pour maintenir l'esthétique visuelle, l'expérience utilisateur et le flux de navigation exacts. Pour le stockage des données, utilisez SQLite3. Générez la base de données et remplissez-la en utilisant la structure et le contenu trouvés dans le document [sample backup report](../api-reference/database-values), en vous assurant que chaque champ du JSON est entièrement intégré et persisté.

L'IA a généré l'invite suivante :

>Créez un plan de mise en œuvre complet pour un prototype d'application Next.js avec les exigences suivantes :
>
>1. Pile technique :
>   - Next.js 14+ avec App Router
>   - TypeScript pour la sécurité des types
>   - SQLite3 pour la persistance des données
>   - TailwindCSS pour le style
>   - React Server Components lorsque cela est approprié
>   - Composants client pour les éléments interactifs
>
>2. Conception de la base de données :
>   - Analysez le document de rapport de sauvegarde exemple pour créer un schéma SQLite optimal
>   - Concevez des tables pour stocker efficacement toutes les données de sauvegarde
>   - Incluez des index pour les requêtes courantes
>   - Implémentez la validation des données et la sécurité des types
>
>3. Structure de l'application :
>   - Implémentez l'UI/UX exacte à partir de la base de code fournie
>   - Créez des composants réutilisables pour les éléments courants
>   - Configurez un routage approprié en utilisant App Router
>   - Implémentez des mises en page réactives
>   - Ajoutez la prise en charge du Thème Sombre/Clair
>
>4. Fonctionnalités principales :
>   - Tableau de bord aperçu avec table d'état des machines
>   - Vue détaillée de la machine avec Historique des sauvegardes
>   - Visualisation des données à l'aide de graphiques
>   - Mises à jour de l'état de la Sauvegarde en temps réel
>   - Gestion appropriée des Erreurs et états de chargement
>
>5. Gestion des données :
>   - Créez des routes API pour les opérations sur les données
>   - Implémentez des stratégies de récupération de données efficaces
>   - Ajoutez une validation des données appropriée
>   - Incluez la gestion des Erreurs pour les opérations de base de données
>
>Veuillez fournir un plan de mise en œuvre détaillé qui couvre tous ces aspects tout en conservant la conception visuelle et l'expérience Utilisateur existantes.

J'ai copié le prompt généré dans le presse-papiers.

### Démarrer le parcours de mise en œuvre {/* #start-the-implementation-journey */}

J'ai créé une nouvelle discussion en cliquant sur le bouton **+**, je suis passé en mode **Agent** et j'ai collé le prompt en utilisant Ctrl+Shift+V (en tant que texte).

Une fois le plan généré, j'ai tapé `please, implement this plan` dans la discussion pour commencer la mise en œuvre.

:::note
Je n'ai inclus que le point de départ car je n'ai pas enregistré tous les prompts utilisés. Il y en avait beaucoup.
:::

# Notes {/* #notes */}

- Certains modèles peuvent rester bloqués lors de la correction de bugs. "claude-3.5" et "claude-4" sont généralement meilleurs, mais il faut parfois essayer un autre modèle (GPT, Gemini, etc.).
Pour des bugs ou des Erreurs complexes, utilisez un prompt pour analyser les causes possibles de l'Erreur au lieu de simplement demander de la corriger.
- Lors de modifications complexes, utilisez un prompt pour créer un plan, puis demandez à l'agent IA de le mettre en œuvre. Cela fonctionne toujours mieux.
- Soyez précis lors de la modification du code source. Si possible, sélectionnez la partie pertinente du code dans l'éditeur et appuyez sur Ctrl+L pour l'inclure dans la discussion en tant que contexte.
- Incluez également une référence au fichier que vous mentionnez dans la discussion pour aider l'agent IA à se concentrer sur la partie pertinente du code et éviter d'effectuer des modifications dans d'autres parties du code.
- J'ai tendance à anthropomorphiser l'agent IA étant donné qu'il utilise constamment « nous », « notre code » et « souhaitez-vous que je... ». C'est aussi pour améliorer mes chances de survie au cas où (ou [quand](https://ai-2027.com/)) Skynet deviendrait conscient et que le Terminator serait inventé.
- Parfois, utilisez [Gemini](https://gemini.google.com/app), [Deepseek](https://chat.deepseek.com/), [ChatGPT](https://chat.openai.com/), [Manus](https://manus.im/app),... pour générer des prompts avec de meilleures instructions pour l'agent IA.
