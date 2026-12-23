# Maintenance de la base de données {/* #database-maintenance */}

Gérez vos données de sauvegarde et optimisez les performances via des opérations de maintenance de la base de données.

![Maintenance de la base de données](../../assets/screen-settings-database-maintenance.png)

<br/>

## Sauvegarde de la base de données {/* #database-backup */}

Créez une sauvegarde de l'intégralité de votre base de données pour la conserver en lieu sûr ou à des fins de migration.

1.  Accédez à [Paramètres → Maintenance de la base de données](database-maintenance.md).
2.  Dans la section **Sauvegarde de la base de données**, sélectionnez un format de sauvegarde :
    - **Fichier de base de données (.db)** : Format binaire - sauvegarde la plus rapide, préserve exactement toute la structure de la base de données
    - **Dump SQL (.sql)** : Format texte - instructions SQL lisibles par l'homme, modifiables avant la restauration
3.  Cliquez sur <IconButton icon="lucide:download" label="Télécharger la sauvegarde" />.
4.  Le fichier de sauvegarde sera téléchargé sur votre ordinateur avec un nom de fichier horodaté.

**Formats de sauvegarde :**

- **Format .db** : Recommandé pour les sauvegardes régulières. Crée une copie exacte du fichier de base de données en utilisant l'API de sauvegarde de SQLite, garantissant la cohérence même lorsque la base de données est en cours d'utilisation.
- **Format .sql** : Utile pour la migration, l'inspection ou lorsque vous devez modifier les données avant la restauration. Contient toutes les instructions SQL nécessaires pour recréer la base de données.

Aucun des deux formats n'inclut `/app/data/.duplistatus.key`. Effectuez également une sauvegarde de ce fichier si vous devez restaurer des paramètres chiffrés sur une autre instance. Gardez la clé privée et conservez ses permissions `0400`.

**Bonnes pratiques :**

- Créez des sauvegardes régulières avant les opérations majeures (nettoyage, fusion, etc.)
- Stockez les sauvegardes dans un emplacement sûr, séparé de l'application
- Testez périodiquement les procédures de restauration pour vous assurer que les sauvegardes sont valides

<br/>

## Restaurer la base de données {/* #database-restore */}

Restaurez votre base de données à partir d'un fichier de sauvegarde précédemment créé.

1.  Accédez à [Paramètres → Maintenance de la base de données](database-maintenance.md).
2.  Dans la section **Restaurer la base de données**, cliquez sur l'entrée de fichier et sélectionnez un fichier de sauvegarde :
    - Formats pris en charge : `.db`, `.sql`, `.sqlite`, `.sqlite3`
    - Taille des fichiers : maximale : 200 Mo
3.  Cliquez sur <IconButton icon="lucide:upload" label="Restaurer la base de données" />.
4.  Confirmez l'Action dans la boîte de dialogue.

**Processus de restauration :**

- Une sauvegarde de sécurité de la base de données Actuel est automatiquement créée avant la restauration
- La base de données Actuel est remplacée par le fichier de sauvegarde
- Tous les sessions sont effacées pour des raisons de sécurité (les Utilisateurs doivent effectuer une Connexion à nouveau)
- L'intégrité de la base de données est vérifiée après la restauration
- Tout les caches sont effacés pour garantir des données à jour

**Formats de restauration :**

- **Fichiers .db** : Le fichier de base de données est directement remplacé. Méthode de restauration la plus rapide.
- **Fichiers .sql** : Les instructions SQL sont exécutées pour recréer la base de données. Permet une restauration sélective si nécessaire.

:::warning
La restauration d'une base de données **remplacera toutes les données actuelles**. Cette action est irréversible.  
Une sauvegarde de sécurité est créée automatiquement, mais il est recommandé de créer votre propre sauvegarde avant de restaurer.
 
**Important :** Après la restauration, toutes les sessions Utilisateur sont effacées pour des raisons de sécurité. Vous devrez effectuer une Connexion à nouveau.
:::

**Dépannage :**

- Si la restauration échoue, la base de données d'origine est automatiquement restaurée à partir de la sauvegarde de sécurité
- Assurez-vous que le fichier de sauvegarde n'est pas corrompu et qu'il correspond au format attendu
- Pour un déplacement vers une autre instance, restaurez le `.duplistatus.key` correspondant dans le répertoire de données avant de démarrer l'application avec la base de données restaurée. Sans la clé correspondante, vous devrez saisir à nouveau les paramètres chiffrés tels que les mots de passe SMTP et du serveur duplicati.
- Pour les bases de données volumineuses, le processus de restauration peut prendre plusieurs minutes

<br/>

---

<br/>

:::note
Ceci s'applique à toutes les fonctions de maintenance ci-dessous : toutes les statistiques sur le tableau de bord, les pages de détails et les graphiques sont calculées à l'aide des données de la base de données **duplistatus**. La suppression d'anciennes informations aura un impact sur ces calculs.
 
Si vous supprimez accidentellement des données, vous pouvez les restaurer à l'aide de la fonctionnalité [Collecter les journaux de sauvegarde](../collect-backup-logs.md).
:::

Le service cron **compacte** également la base de données chaque Dimanche à 04:00 UTC. Cette opération supprime les lignes de sauvegarde dont le serveur n'existe plus, les lignes de serveur sans rapport de sauvegarde restant, les paramètres de Surveillance des sauvegardes et de notification en retard résiduels, les anciennes lignes de distribution de Résumé quotidien, et exécute SQLite `VACUUM` pour récupérer de l'espace disque. La suppression d'un serveur ou d'une tâche de sauvegarde nettoie toujours les paramètres correspondants immédiatement.

<br/>

## Période de nettoyage des données {/* #data-cleanup-period */}

Supprimez les enregistrements de sauvegarde obsolètes pour libérer de l'espace de Stockage et améliorer les performances du Système.

1.  Accédez à [Paramètres → Maintenance de la base de données](database-maintenance.md).
2.  Choisissez une période de rétention :
    - **6 mois** : Conserver les enregistrements des 6 derniers mois.
    - **1 an** : Conserver les enregistrements de la dernière année.
    - **2 ans** : Conserver les enregistrements des 2 dernières années (Par défaut).
    - **Supprimer toutes les données** : Supprimer tous les enregistrements de sauvegarde et les serveurs. 
3.  Cliquez sur <IconButton icon="lucide:trash-2" label="Effacer les anciens enregistrements" />.
4.  Confirmez l'Action dans la boîte de dialogue.

**Effets du nettoyage :**

- Supprime les enregistrements de sauvegarde antérieurs à la période sélectionnée
- Met à jour toutes les Statistiques et Métriques associées

:::warning

La sélection de l'option "Supprimer toutes les données" **supprimera définitivement tous les enregistrements de sauvegarde et les paramètres de configuration** du système.

Il est fortement recommandé de créer une Sauvegarde de la base de données avant de procéder à cette Action.

:::

<br/>

## Supprimer les données de la tâche de sauvegarde {/* #delete-backup-job-data */}

Supprimez les données d'une tâche de sauvegarde (type) spécifique.

1.  Accédez à [Paramètres → Maintenance de la base de données](database-maintenance.md).
2.  Sélectionnez une tâche de sauvegarde dans la liste déroulante.
    - Les sauvegardes seront classées par Alias du serveur ou nom, puis par Nom de la sauvegarde.
3.  Cliquez sur <IconButton icon="lucide:folder-open" label="Supprimer la tâche de sauvegarde" />.
4.  Confirmez l'Action dans la boîte de dialogue.

**Effets de la suppression :**

- Supprime définitivement toutes les données associées à cette tâche de sauvegarde / ce Serveur.
- Nettoie les paramètres de configuration associés.
- Met à jour les statistiques du tableau de bord en conséquence.

<br/>

## Supprimer les données du serveur {/* #delete-server-data */}

Supprimez un serveur spécifique et toutes ses données de sauvegarde associées.

1.  Accédez à [Paramètres → Maintenance de la base de données](database-maintenance.md).
2.  Sélectionnez un serveur dans la liste déroulante.
3.  Cliquez sur <IconButton icon="lucide:server" label="Supprimer les données du serveur" />.
4.  Confirmez l'Action dans la boîte de dialogue.

**Effets de la suppression :**

- Supprime définitivement le serveur sélectionné et tous ses enregistrements de sauvegarde
- Nettoie les paramètres de configuration associés
- Met à jour les statistiques du tableau de bord en conséquence

<br/>

## Fusionner les serveurs en double {/* #merge-duplicate-servers */}

Détectez et fusionnez les serveurs en double qui portent le même nom mais possèdent des identifiants différents. Utilisez cette fonctionnalité pour les consolider en une seule entrée de serveur.

Cela peut se produire lorsque le `machine-id` de duplicati change après une mise à niveau ou une réinstallation. Les serveurs en double ne sont affichés que lorsqu'ils existent. Si aucun doublon n'est détecté, la section affichera un message indiquant que tous les serveurs ont des noms uniques.

1.  Accédez à [Paramètres → Maintenance de la base de données](database-maintenance.md).
2.  Si des serveurs en double sont détectés, une section **Fusionner les serveurs en double** apparaîtra.
3.  Examinez la liste des groupes de serveurs en double :
    - Chaque groupe affiche des serveurs avec le même nom mais des identifiants différents
    - Le **Serveur cible** (le plus récent par date de création) est mis en surbrillance
    - Les **Anciens identifiants de serveur** qui seront fusionnés sont listés séparément
4.  Sélectionnez les groupes de serveurs que vous souhaitez fusionner en cochant la case à côté de chaque groupe.
5.  Cliquez sur <IconButton icon="lucide:git-merge" label="Fusionner les serveurs sélectionnés" />.
6.  Confirmez l'Action dans la boîte de dialogue.

**Processus de fusion :**

- Tous les anciens identifiants de serveur sont fusionnés dans le serveur cible (le plus récent par date de création)
- Si les serveurs en cours de fusion appartiennent à plus d'un [Groupe de serveurs](server-settings.md#server-groups), la fusion s'arrête jusqu'à ce qu'ils partagent un groupe ou soient tous Non groupé. Un seul groupe est conservé sur le serveur survivant
- Tous les enregistrements de Sauvegarde et les configurations sont transférés vers le serveur cible
- Les valeurs `backup_id` en double pour le même Nom de la sauvegarde sont consolidées en un seul identifiant (la ligne de sauvegarde la plus récente est conservée)
- Les anciennes entrées de serveur sont supprimées
- Les Statistiques du tableau de bord sont mises à jour automatiquement

:::info[IMPORTANT]
Cette action est irréversible. Une Sauvegarde de la base de données est recommandée avant de confirmer.  
:::

<br/>
