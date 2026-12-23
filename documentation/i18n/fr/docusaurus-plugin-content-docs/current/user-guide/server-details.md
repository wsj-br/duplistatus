# Détails du serveur {/* #server-details */}

Cliquer sur un serveur depuis le tableau de bord ouvre une page contenant une liste des sauvegardes pour ce serveur. Vous pouvez afficher Toutes les sauvegardes ou en sélectionner une spécifique si le serveur possède plusieurs sauvegardes configurées.

![Détails du serveur](../assets/screen-server-backup-list.png)

## Serveur/Statistiques de sauvegarde {/* #serverbackup-statistics */}

Cette section affiche les statistiques pour toutes les sauvegardes sur le serveur ou pour une seule sauvegarde sélectionnée.

- **TOTAL BACKUP JOBS** : Nombre total de tâches de sauvegarde configurées sur ce serveur.
- **TOTAL BACKUP RUNS** : Nombre total d'exécutions de sauvegarde effectuées (tel que rapporté par le serveur duplicati).
- **AVAILABLE VERSIONS** : Nombre de versions disponibles (tel que rapporté par le serveur duplicati).
- **AVG DURATION** : Durée moyenne des sauvegardes enregistrées dans la base de données **duplistatus**.
- **TAILLE DE LA DERNIÈRE SAUVEGARDE** : Taille des fichiers sources du dernier journal de sauvegarde reçu.
- **STOCKAGE TOTAL UTILISÉ** : Stockage utilisé sur la destination de sauvegarde, tel qu'indiqué dans le dernier journal de sauvegarde.
- **TOTAL TÉLÉCHARGÉ** : Somme de toutes les données téléversées enregistrées dans la base de données **duplistatus**.

Si cette sauvegarde ou l'une des sauvegardes sur le serveur (lorsque **Toutes les sauvegardes** est sélectionné) est en retard, un message apparaît sous le résumé.

![Détails du serveur - Sauvegardes planifiées en retard](../assets/screen-server-overdue-message.png)

Cliquez sur le <IconButton icon="lucide:settings" href="settings/backup-monitoring-settings" label="Configurer"/> pour accéder à [Paramètres → Surveillance des sauvegardes](settings/backup-monitoring-settings.md). Ou cliquez sur le <SvgButton SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> dans la barre d'outils pour ouvrir l'interface web du serveur duplicati et vérifier les journaux.

<br/>

## Historique des sauvegardes {/* #backup-history */}

Ce tableau liste les journaux de sauvegarde pour le serveur sélectionné.

![Historique des sauvegardes](../assets/screen-backup-history.png)

- **Nom de la sauvegarde** : Le nom de la sauvegarde dans le serveur duplicati.
- **Date** : L'horodatage de la sauvegarde et le temps écoulé depuis la dernière actualisation de l'écran.
- **Status** : Le statut de la sauvegarde (Succès, Avertissement, Erreur, Fatal).
- **Avertissements/Erreurs** : Le nombre d'avertissements/erreurs rapportés dans le journal de sauvegarde.
- **Versions disponibles** : Le nombre de versions de sauvegarde disponibles sur la destination de sauvegarde. Si l'icône est grisée, les informations détaillées n'ont pas été reçues.
- **Nombre de fichiers, Taille du fichier, Taille téléchargée, Durée, Taille du stockage** : Valeurs telles que rapportées par le serveur duplicati.

:::tip Conseils
• Utilisez le menu déroulant dans la section **Historique des sauvegardes** pour sélectionner **Toutes les sauvegardes** ou une sauvegarde spécifique pour ce serveur.

• Vous pouvez trier n'importe quelle colonne en cliquant sur son en-tête, cliquez à nouveau pour inverser l'ordre de tri.
 
• Cliquez n'importe où sur une ligne pour afficher les [Détails de la sauvegarde](#backup-details).

::: 

:::note
Lorsque **Toutes les sauvegardes** est sélectionné, la liste affiche toutes les sauvegardes triées par défaut de la plus récente à la plus ancienne.
:::

<br/>

## Détails de la sauvegarde {/* #backup-details */}

Cliquer sur un badge de statut dans le tableau de bord (vue tableau) ou sur n'importe quelle ligne dans le tableau de l'historique des sauvegardes affiche les informations détaillées de la sauvegarde.

![Détails de la sauvegarde](../assets/screen-backup-detail.png)

- **Détails du serveur** : Nom du serveur, Alias et Note.
- **Informations de sauvegarde** : L'Horodatage de la sauvegarde et son ID.
- **Statistiques de sauvegarde** : Un résumé des compteurs, des tailles et de la Durée signalés.
- **Résumé du journal** : Le Nombre de Messages signalés.
- **Versions disponibles** : Une liste des versions disponibles (affichée uniquement si les informations ont été reçues dans les journaux).
- **Messages/Avertissements/Erreurs** : Les entrées du journal d'exécution reçues de duplicati. Le sous-titre indique quand le rapport contient moins d'entrées que le total signalé.

<br/>

:::note
Les [instructions de Configuration de duplicati](../installation/duplicati-server-configuration.md#log-lines-and-available-versions) expliquent comment inclure les entrées de journal et ajuster la limite de rapport. Les versions disponibles sont signalées sur la base de l'exécution sélectionnée ; duplistatus ne vérifie pas si ces versions peuvent encore être restaurées.
:::
