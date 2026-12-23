# Collecter les journaux de sauvegarde {/* #collect-backup-logs */}

**duplistatus** peut récupérer les journaux de sauvegarde directement depuis les serveurs duplicati pour alimenter la base de données ou restaurer des données de journal manquantes. L'application ignore automatiquement tous les journaux en double qui existent déjà dans la base de données.

## Étapes pour collecter les journaux de sauvegarde {/* #steps-to-collect-backup-logs */}

### Collecte manuelle {/* #manual-collection */}

1. Cliquez sur l'icône <IconButton icon="lucide:download" /> **Collecter les journaux de sauvegarde** dans la [barre d'outils de l'application](overview.md#application-toolbar).

![Fenêtre contextuelle Collecter les journaux de sauvegarde](../assets/screen-collect-button-popup.png)

2. Sélectionner un serveur

Si vous avez des adresses de serveurs configurées dans [Paramètres → Paramètres du serveur](settings/server-settings.md), sélectionnez-en une dans la liste déroulante pour une collecte immédiate. Si aucun serveur n'est configuré, vous pouvez saisir manuellement les détails du serveur duplicati.

3. Saisissez les détails du serveur duplicati :
    - **Nom d'hôte** : Le nom d'hôte ou l'Adresse IP du serveur duplicati. Vous pouvez saisir plusieurs noms d'hôte séparés par des virgules, par exemple `192.168.1.23,someserver.local,192.168.1.89`
    - **Port** : Le numéro de Port utilisé par le serveur duplicati (Par défaut : `8200`).
    - **Mot de passe** : Saisissez le Mot de passe d'authentification si nécessaire.
    - **Télécharger les données JSON collectées** : Activez cette option pour Télécharger les données collectées par duplistatus.
4. Cliquez sur **Collecter les sauvegardes**.

***Remarques :***
- Si vous saisissez plusieurs noms d'hôte, la collecte sera effectuée en utilisant le même Port et le même Mot de passe pour tous les Serveurs.
- **duplistatus** détectera automatiquement le meilleur protocole de connexion (HTTPS ou HTTP). Il tente d'abord le HTTPS (avec une validation SSL appropriée), puis le HTTPS avec des certificats auto-signés, et enfin le HTTP en dernier recours.

:::tip
Les boutons <IconButton icon="lucide:download" /> sont disponibles dans [Paramètres → Surveillance des sauvegardes](settings/backup-monitoring-settings.md) et [Paramètres → Paramètres du serveur](settings/server-settings.md) pour une collecte sur un seul serveur.
:::

<br/>

### Collecte en masse {/* #bulk-collection */}

_Faites un clic droit_ sur le bouton <IconButton icon="lucide:download" /> **Collecter les journaux de sauvegarde** dans la barre d'outils de l'application pour effectuer une collecte depuis tous les serveurs configurés.

![Menu contextuel Tout collecter](../assets/screen-collect-button-right-click-popup.png)

:::tip
Vous pouvez également utiliser le bouton <IconButton icon="lucide:import" label="Tout collecter"/> dans les pages [Paramètres → Surveillance des sauvegardes](settings/backup-monitoring-settings.md) et [Paramètres → Paramètres du serveur](settings/server-settings.md) pour effectuer une collecte depuis tous les serveurs configurés.
:::

## Comment fonctionne le processus de collecte {/* #how-the-collection-process-works */}

- **duplistatus** détecte automatiquement le meilleur protocole de connexion et se connecte au serveur duplicati spécifié.
- Il récupère l'Historique des sauvegardes, les informations de journal et les paramètres de sauvegarde (pour la Surveillance des sauvegardes).
- Tous les journaux déjà présents dans la base de données **duplistatus** sont Ignoré.
- Les nouvelles données sont traitées et stockées dans la base de données locale, y compris la Version de duplicati signalée dans chaque journal de sauvegarde. La [version du tableau de bord](dashboard.md#duplicati-server-version) est extraite du dernier journal stocké — **duplistatus** ne lit pas la Version actuellement en cours d'exécution sur le serveur. Après une mise à niveau de duplicati, effectuez une collecte ou attendez une nouvelle sauvegarde pour que le tableau de bord puisse afficher la nouvelle Version.
- L'URL utilisée (avec le protocole détecté) sera stockée ou mise à jour dans la base de données locale.
- **Nommage du serveur** : un serveur existant conserve son nom stocké — la collecte ne le Renommer pas, même lorsque duplicati signale un nom de machine différent (duplicati signale souvent le nom d'hôte du système d'exploitation, par exemple un identifiant de conteneur Docker). Un nouveau serveur est créé avec le nom signalé par duplicati ; lorsqu'un autre serveur utilise déjà ce nom, un suffixe numérique est ajouté (par exemple `oc-micro (2)`). Le nom suit le `--machine-name` signalé dans les journaux de sauvegarde ; utilisez l'**Alias** dans [Paramètres du serveur](settings/server-settings.md) pour modifier la façon dont le serveur est affiché.
- Si l'option de Téléchargement est sélectionnée, elle téléchargera les données JSON collectées dès que des données sont reçues du serveur duplicati — même si les journaux échouent à la validation ou ne peuvent pas être importés dans la base de données. Le nom du fichier sera au format suivant : `[serverName]_collected_[Timestamp].json`. L'Horodatage utilise le format de Date ISO 8601 (YYYY-MM-DDTHH:MM:SS).
- Le tableau de bord se met à jour pour refléter les nouvelles informations.

:::note Des serveurs en double apparaissent après la collecte ?
Si le même serveur apparaît plus d'une fois après la collecte des journaux de sauvegarde (ou après une réinstallation/mise à jour de Duplicati), cela est généralement causé par un changement de `machine_id` ou par un bug de l'API Duplicati qui mélange l'id `identity` et le `machine_id`. La solution consiste à aligner les ids sur le serveur Duplicati (modifier `identity.txt`/`machineid.txt` ou configurer **Duplicati → Paramètres → Options avancées → Machine-id**), redémarrer Duplicati, puis fusionner les entrées dans **duplistatus** via [Paramètres → Maintenance de la base de données → Fusionner les serveurs en double](settings/database-maintenance.md#merge-duplicate-servers). Voir [Serveurs en double sur le tableau de bord](troubleshooting.md#duplicate-servers-on-the-dashboard) pour les étapes complètes.
:::

## Dépannage des problèmes de collecte {/* #troubleshooting-collection-issues */}

La collecte des journaux de sauvegarde nécessite que le serveur Duplicati soit accessible depuis l'installation de **duplistatus**. Si vous rencontrez des problèmes, veuillez vérifier les points suivants :

- Vérifier que le Nom d'hôte (ou l'Adresse IP) et le Port sont corrects. Vous pouvez Tester cela en accédant à l'interface utilisateur du serveur duplicati dans votre navigateur (par ex. `http://hostname:port`).
- Vérifier que **duplistatus** peut se connecter au serveur duplicati. Un problème courant est la résolution de nom DNS (le Système ne parvient pas à trouver le serveur via son Nom d'hôte). Voir plus dans la [section de dépannage](troubleshooting.md#collect-backup-logs-not-working).
- S'assurer que le Mot de passe fourni est correct.
- Sur duplicati 2.4+, `/api/v1/systeminfo` laisse l'option `machine-id` Par défaut vide et `/api/v1/serversettings` inclut uniquement `--machine-id` lorsqu'il est explicitement remplacé. Quand aucun des deux ne fournit d'id, **duplistatus** attribue un ID du serveur provisoire (`pending-*`) en utilisant le `MachineName` du serveur et le fusionne automatiquement dans le véritable `machine-id` de duplicati dès que la première Sauvegarde arrive après un Téléverser.
