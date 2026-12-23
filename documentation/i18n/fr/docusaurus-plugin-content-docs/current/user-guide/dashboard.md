# Tableau de bord {/* #dashboard */}

## Aperçu du tableau de bord {/* #dashboard-summary */}

Cette section affiche les statistiques agrégées pour les serveurs visibles par l'utilisateur connecté. L'utilisateur administrateur voit tous les serveurs. Un utilisateur non administrateur voit tous les serveurs, sauf si un administrateur limite ce compte dans [Utilisateurs](settings/user-management-settings.md#server-visibility). Un filtre de groupe limite davantage les totaux, les cartes, le tableau et les graphiques à ce groupe.

Si aucun serveur n'est encore enregistré, le tableau de bord affiche **Aucun serveur trouvé** avec des instructions pour ouvrir **Paramètres → Serveurs** et cliquer sur [**Configurer un nouveau serveur**](settings/server-settings.md#set-up-new-server), ou pour utiliser **Collecter les journaux de sauvegarde** dans la barre d'outils. **Ouvrir les paramètres du serveur** redirige vers Paramètres → Serveurs.

![Aperçu du tableau de bord](../assets/screen-dashboard-summary.png)
![Tableau de bord - tableau](../assets/screen-dashboard-summary-table.png)

- **Nombre total de serveurs** : Le nombre de serveurs surveillés.
- **Nombre total de tâches de sauvegarde** : Le nombre total de tâches de sauvegarde (types) configurées pour tous les serveurs.
- **Nombre total d'exécutions de sauvegarde** : Le nombre total de journaux de sauvegarde reçus ou collectés pour tous les serveurs.
- **Taille totale des sauvegardes** : La taille combinée de toutes les données sources, basée sur les derniers journaux de sauvegarde reçus.
- **Stockage total utilisé** : L'espace de stockage total utilisé par les sauvegardes sur la destination de sauvegarde (par exemple, stockage cloud, serveur FTP, disque local), basé sur les derniers journaux de sauvegarde.
- **Taille totale téléchargée** : La quantité totale de données téléversées depuis le serveur duplicati vers la destination (par exemple, stockage local, FTP, fournisseur cloud).
- **Sauvegardes en retard** (tableau) : Le nombre de sauvegardes en retard. Voir [Paramètres des notifications de sauvegarde](settings/backup-notifications-settings.md).
- **Basculement de mise en page** : Permet de basculer entre la disposition en cartes (par défaut) et la disposition en tableau.

Ces titres conservent **Total** lorsque **Tous les serveurs visibles** est sélectionné, y compris quand le filtre de groupe est masqué parce qu'aucun groupe ne contient de serveur. Lorsqu'un groupe ou **Non groupé** est sélectionné, **Total** est remplacé par ce nom, par exemple **Office Servers** et **Office Backup Jobs**. Un compte limité à un seul groupe utilise le nom de ce groupe. **Sauvegardes en retard** reste inchangé.

:::tip Vous voyez des serveurs en double ?
Si le même serveur apparaît plusieurs fois sur le tableau de bord, utilisez [Paramètres → Maintenance de la base de données → Fusionner les serveurs en double](settings/database-maintenance.md#merge-duplicate-servers) pour les consolider. Des doublons peuvent survenir lors de la réinstallation ou de la mise à niveau de duplicati, car l'`machine_id` du serveur peut changer et **duplistatus** le traite alors comme un nouveau serveur.
:::

## Filtrage des serveurs {/* #server-filtering */}

Vous pouvez filtrer les serveurs et les sauvegardes affichés sur le tableau de bord à l'aide du champ de recherche dans la barre d'outils de l'application. Cliquez sur l'icône de filtre <IconButton icon="lucide:search" /> pour afficher le champ de recherche. À côté, **Groupe** apparaît lorsqu'au moins un groupe contient un serveur. Cela limite le tableau de bord à **Tous les serveurs visibles**, à un [Groupe de serveurs](settings/server-settings.md#server-groups) contenant un serveur, ou à **Non groupé** lorsque certains serveurs n'ont pas de groupe. Les groupes vides sont omis. Le choix reste dans l'adresse de la page et met immédiatement à jour les cartes, le tableau, les totaux et les graphiques ; il persiste après l'actualisation et le basculement entre les cartes et le tableau. La recherche affine toujours les serveurs au sein de ce groupe. Les totaux et les graphiques suivent la même portée. Un groupe manquant ou non visible affiche une notification d'indisponibilité et **Effacer le filtre** ; il ne revient pas à l'affichage de tous les serveurs. Un compte limité à un seul groupe voit ce groupe sous forme d'étiquette au lieu du sélecteur.

**Correspondances du filtre :**
- ID du serveur
- URL du serveur
- Noms des tâches de sauvegarde

**Portée :**
- Filtre à la fois les vues en cartes et en tableau sur le tableau de bord
- L'état de la session est maintenu via le fournisseur de filtre du serveur du tableau de bord
- S'efface lorsque vous actualisez ou quittez le tableau de bord

Cela permet de localiser rapidement des serveurs ou des sauvegardes spécifiques parmi de nombreux systèmes surveillés.

## Disposition en cartes {/* #cards-layout */}

La disposition en cartes affiche l'état du journal de sauvegarde le plus récent reçu pour chaque sauvegarde.

![Disposition en cartes](../assets/duplistatus_dash-cards.svg)

- **Nom du serveur** : Nom du serveur duplicati (ou l'alias)
  - Survoler le **Nom du serveur** affichera le nom du serveur et la note
- **État global** : L'état du serveur. Les sauvegardes en retard s'afficheront avec un état **Avertissement**
- **Groupe** : Une petite pastille à gauche de la version, indiquant le nom du groupe du serveur. Les serveurs sans groupe n'ont pas de pastille. La pastille est masquée lorsqu'aucun groupe ne contient de serveur, et elle peut être désactivée dans les [Paramètres d'affichage](settings/display-settings.md).
- **Version** : La version de duplicati issue du dernier journal de sauvegarde, affichée à gauche de l'indicateur d'état. Voir [Version du serveur duplicati](#duplicati-server-version).
- **Informations récapitulatives** : Le nombre total de fichiers, la taille et le stockage utilisés pour toutes les sauvegardes de ce serveur. Affiche également la durée écoulée depuis la dernière sauvegarde reçue (survolez pour afficher l'horodatage).
- **Liste des sauvegardes** : Un tableau avec toutes les sauvegardes configurées pour ce serveur, avec 3 colonnes :
  - **Nom de la sauvegarde** : Nom de la sauvegarde dans le serveur duplicati.
  - **Historique des états** : État des 10 dernières sauvegardes reçues.
  - **Dernière sauvegarde reçue** : Le temps écoulé depuis l'heure actuelle jusqu'au dernier journal reçu. Une icône d'avertissement s'affiche si la sauvegarde est en retard.
    - Le temps est affiché au format abrégé : `m` pour les minutes, `h` pour les heures, `d` pour les jours, `w` pour les semaines, `mo` pour les mois, `y` pour les années.

L'ordre des cartes suit l'**Ordre de tri des cartes** dans [Paramètres d'affichage](settings/display-settings.md). Avec **Par groupe d'abord** activé, les cartes restent triées par nom de groupe, les serveurs non groupés étant placés en dernier, et ce tri s'applique à l'intérieur de chaque groupe. S'il est désactivé, le tri s'applique à l'ensemble de la liste des cartes.

La vue du panneau propose deux affichages d'informations, accessibles en cliquant sur le bouton en haut à droite du panneau latéral :

- État : Affiche les statistiques des tâches de sauvegarde par état, avec une liste des sauvegardes en retard et des tâches de sauvegarde avec un état Avertissements/Erreurs. Lorsqu'un groupe ou **Non groupé** est sélectionné, les en-têtes indiquent **Succès dans _nom du groupe_**, **Sauvegardes en retard dans _nom du groupe_** et **Avertissements et erreurs dans _nom du groupe_**. Un compte limité à un seul groupe voit le nom de ce groupe dans ces en-têtes.

![panneau d'état](../assets/screen-overview-side-status.png)

- Métriques : Afficher des graphiques avec la durée, la taille du fichier et la taille du stockage au fil du temps. Si aucun serveur individuel n'est sélectionné, la légende est **Tous les serveurs** pour tous les serveurs visibles ou inclut le nom du groupe, par exemple **Tous les serveurs dans Office** ou **Tous les serveurs dans Non groupé**. Les utilisateurs limités à un groupe voient le nom de ce groupe. La disposition du tableau utilise la même légende sous la liste des serveurs.

![panneau des graphiques](../assets/screen-overview-side-charts.png)

### Détails de la sauvegarde {/* #backup-details */}

Le survol d'une sauvegarde dans la liste affiche les détails du dernier journal de sauvegarde reçu et toute information sur le retard.

![Détails du retard](../assets/screen-backup-tooltip.png)

- **Nom du serveur : Sauvegarde** : Le nom ou l'Alias du serveur duplicati et de la sauvegarde, affichera également le nom du serveur et la note.
  - L'alias et la note peuvent être configurés dans [Paramètres → Paramètres du serveur](settings/server-settings.md).
- **Notification** : Une icône affichant le paramètre de [Notifications de sauvegarde](#notifications-icons) pour les nouveaux journaux de sauvegarde.
- **Date** : L'horodatage de la sauvegarde et le temps écoulé depuis la dernière actualisation de l'écran.
- **État** : L'état de la dernière sauvegarde reçue (Succès, Avertissement, Erreur, Fatal).
- **Durée, Nombre de fichiers, Taille du fichier, Taille du stockage, Taille téléchargée** : Valeurs telles que rapportées par le serveur duplicati.
- **Versions disponibles** : Le nombre de versions de sauvegarde stockées sur la destination de sauvegarde au moment de la sauvegarde.

Si cette sauvegarde est en retard, l'infobulle affiche également :

- **Sauvegarde attendue** : L'heure à laquelle la sauvegarde était attendue, incluant la période de grâce configurée (temps supplémentaire autorisé avant le marquage comme en retard).

Vous pouvez également cliquer sur les boutons en bas pour ouvrir [Paramètres → Notifications de sauvegarde](settings/backup-notifications-settings.md) afin de configurer les paramètres de surveillance ou ouvrir l'interface Web du serveur duplicati.

## Disposition en tableau {/* #table-layout */}

La disposition en tableau liste les journaux de sauvegarde les plus récents reçus pour tous les serveurs et toutes les sauvegardes.

Lorsque **Tous les serveurs visibles** est sélectionné et qu'au moins un groupe contient un serveur, ces lignes se placent sous des en-têtes de groupe réductibles. Le nom du groupe est en gras et en vert, avec le nombre de serveurs visibles à côté. Les noms des serveurs dans un groupe ouvert sont en retrait, et **Non groupé** est placé en dernier. Choisir un groupe, ou **Non groupé**, dans la barre d'outils revient à une liste à plat. Le tri d'une colonne ordonne les lignes à l'intérieur de chaque groupe ouvert et maintient les groupes ensemble. Les groupes réduits sont mémorisés pour l'utilisateur connecté.

![Mode tableau du tableau de bord](../assets/screen-main-dashboard-table-mode.png)

- **Nom du serveur** : Le nom du serveur duplicati (ou Alias)
  - Sous le nom se trouve la note du serveur
- **Nom de la sauvegarde** : Le nom de la sauvegarde sur le serveur duplicati.
- **Version** : La version de duplicati issue du dernier journal de sauvegarde pour cette tâche de sauvegarde. Voir [Versions de duplicati](#duplicati-server-version).
- **Versions disponibles** : Le nombre de versions de sauvegarde stockées sur la destination de sauvegarde. Si l'icône est grisée, les informations détaillées n'ont pas été reçues dans le journal. Voir les [Configuration de duplicati](../installation/duplicati-server-configuration.md) pour plus de détails.
- **Nombre de sauvegardes** : Le nombre de sauvegardes rapporté par le serveur duplicati.
- **Date de la dernière sauvegarde** : L'horodatage du dernier journal de sauvegarde reçu et le temps écoulé depuis la dernière actualisation de l'écran.
- **État de la dernière sauvegarde** : L'état de la dernière sauvegarde reçue (Succès, Avertissement, Erreur, Fatal).
- **Durée** : La durée de la sauvegarde au format HH:MM:SS.
- **Avertissements/Erreurs** : Le nombre d'avertissements et d'erreurs rapportés dans le journal de sauvegarde, affiché sous la forme `warnings/errors` (par exemple `0/0`).
- **Paramètres** :
  - **Notifications** : Une icône indiquant le paramètre de notification configuré pour les nouveaux journaux de sauvegarde.
  - **Configuration de duplicati** : Un bouton pour ouvrir l'interface web du serveur duplicati

Vous pouvez utiliser les [Paramètres d'affichage](settings/display-settings.md) pour configurer la taille du tableau et d'autres configurations.

Les graphiques de Métriques sous le tableau utilisent la même légende que le panneau latéral des cartes.

### Icônes de notifications {/* #notifications-icons */}

| Icône                                                                                                                              | Option de notification | Description                                                                                         |
|------------------------------------------------------------------------------------------------------------------------------------|---------------------|-----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:message-square-off" style={{border: 'none', padding: 0, color: '#9ca3af', background: 'transparent'}} />  | Désactivé                 | Aucune notification ne sera envoyée quand un nouveau journal de sauvegarde est reçu.                                     |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> | Tout                 | Des notifications seront envoyées pour chaque nouveau journal de sauvegarde, quel que soit son statut.                      |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#fbbf24', background: 'transparent'}} /> | Avertissements            | Des notifications seront envoyées uniquement pour les journaux de sauvegarde ayant un statut Avertissement, Inconnu, Erreur ou Fatal. |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#f87171', background: 'transparent'}} /> | Erreurs              | Des notifications seront envoyées uniquement pour les journaux de sauvegarde ayant un statut Erreur ou Fatal.                    |

:::note
Ce paramètre de notification s'applique uniquement lorsque **duplistatus** reçoit un nouveau journal de sauvegarde d'un serveur duplicati. Les notifications de sauvegarde en retard sont configurées séparément et seront envoyées indépendamment de ce paramètre.
:::

### Détails du retard {/* #overdue-details */}

Le survol de l'icône d'avertissement de sauvegarde en retard affiche des détails sur la sauvegarde en retard.

![Détails du retard](../assets/screen-overdue-backup-hover-card.png)

- **Vérifier** : Quand la dernière vérification de retard a été effectuée. Configurez la fréquence dans [Paramètres des notifications de sauvegarde](settings/backup-notifications-settings.md).
- **Dernière sauvegarde** : Quand le dernier journal de sauvegarde a été reçu.
- **Sauvegarde attendue** : L'heure à laquelle la sauvegarde était attendue, incluant la période de grâce configurée (temps supplémentaire autorisé avant le marquage comme en retard).
- **Dernier notification** : Quand la dernière notification de retard a été envoyée.

## Versions de duplicati {/* #duplicati-server-version */}

Le tableau de bord affiche la version de duplicati rapportée dans le dernier journal de sauvegarde pour chaque serveur (vue carte) ou tâche de sauvegarde (vue tableau).

- **Où cela apparaît** : À gauche de l'indicateur d'état sur les cartes, et dans la colonne **Version** sur le tableau (après **En retard / Prochaine exécution**). Vous pouvez masquer le badge de la carte depuis les [Paramètres d'affichage](settings/display-settings.md) ou [Versions de duplicati](settings/duplicati-versions.md). La colonne du tableau reste toujours visible.
- **Couleur** : Un texte gris signifie que la version correspond à la dernière version publiée pour ce canal (ou que la comparaison est Indisponible). Un jaune Avertissement signifie que la version est plus ancienne que la dernière version publiée pour ce canal.
- **Info-bulle** : Survolez ou cliquez sur le numéro de version pour voir le canal de mise à jour (`stable`, `beta`, `experimental` ou `canary`), la version du serveur et la dernière version disponible pour ce canal.

**duplistatus** compare la version issue du journal de sauvegarde avec les dernières versions de duplicati publiées sur GitHub. Les administrateurs peuvent consulter les versions de canal mises en cache et configurer l'intervalle de vérification ainsi que l'heure de début dans [Paramètres → Versions de duplicati](settings/duplicati-versions.md). Le cache est également actualisé au démarrage lorsqu'il est plus ancien que l'intervalle sélectionné. Les mises à jour GitHub réussies et en échec sont enregistrées dans le [Journal d'audit](settings/audit-logs-viewer.md) en tant que `duplicati_version_refresh` (initié par `startup`, `cron` ou `manual`).

:::important
**duplistatus** n'interroge pas le Serveur duplicati pour obtenir la version en cours d'exécution. Il utilise la version stockée dans le dernier journal de sauvegarde reçu ou [Collecté](collect-backup-logs.md). Après une mise à niveau de duplicati, le tableau de bord continue d'afficher la version précédente jusqu'à ce qu'un nouveau journal de sauvegarde arrive.
:::

### Versions de sauvegarde disponibles {/* #available-backup-versions */}

Cliquer sur l'icône d'horloge bleue ouvre une liste des versions de sauvegarde disponibles au moment de la sauvegarde, telles que rapportées par le Serveur duplicati.

![Versions disponibles](../assets/screen-available-backups-modal.png)

- **Détails de la sauvegarde** : Affiche le Nom du serveur et l'Alias, la Note du serveur, le Nom de la sauvegarde et Quand la sauvegarde a été exécutée.
- **Détails de la version** : Affiche le Nombre de version, la Date de création et l'Âge.

:::note
Si l'icône est grisée, cela signifie qu'aucune information détaillée n'a été reçue dans les journaux de messages.
Voir les [instructions de Configuration de duplicati](../installation/duplicati-server-configuration.md) pour plus de détails.
:::
