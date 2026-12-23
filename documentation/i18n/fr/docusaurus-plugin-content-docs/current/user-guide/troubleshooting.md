# Dépannage {/* #troubleshooting */}

### Le tableau de bord ne se charge pas {/* #dashboard-not-loading */}
- Vérifier si le conteneur est en cours d'exécution : `docker ps`
- Vérifier que le port 9666 est accessible
- Vérifier les journaux du conteneur : `docker logs duplistatus`
- Si vous utilisez un proxy inverse, vérifier les erreurs dans les journaux du proxy inverse
- Si vous utilisez des listes blanches IP, vérifier les erreurs dans les journaux de la liste blanche IP

### Aucune donnée de sauvegarde {/* #no-backup-data */}
- Vérifier la configuration du serveur duplicati
- Vérifier la connectivité réseau entre les serveurs
- Examiner les journaux de duplistatus pour détecter des erreurs
- S'assurer que les tâches de sauvegarde sont en cours d'exécution
- Si vous utilisez des Clés API, s'assurer que la clé API est correcte, que la Portée est correcte et non Expiré (une clé de Lecture ne peut pas Téléverser)

### Les notifications ne fonctionnent pas {/* #notifications-not-working */}
- Vérifier la configuration des notifications
- Vérifier la connectivité du serveur NTFY (si vous utilisez NTFY)
- Tester les paramètres de notification
- Vérifier les journaux de notification
- Si vous êtes administrateur, recherchez la sirène rouge dans la barre d'outils et ouvrez la page des paramètres E-mail ou NTFY associée. Voir [Échecs de distribution](delivery-failures.md).

### Les nouvelles sauvegardes ne s'affichent pas {/* #new-backups-not-showing */}

Si vous voyez des Avertissements du serveur duplicati tels que `HTTP Response request failed for:` et `Failed to send message: System.Net.Http.HttpRequestException:`, et que les nouvelles sauvegardes n'apparaissent pas dans le tableau de bord ou dans l'Historique des sauvegardes :

- **Vérifier la Configuration de duplicati** : Confirmer que duplicati est correctement configuré pour envoyer du JSON à **duplistatus**. Sur duplicati 2.0.9.106 et versions ultérieures, utilisez `--send-http-json-urls` pointant vers `/api/upload`. Sur les anciennes versions de duplicati, utilisez `--send-http-url` avec `--send-http-result-output-format=Json`. Voir [Configuration du serveur duplicati](../installation/duplicati-server-configuration.md).
- **Vérifier la connectivité réseau** : S'assurer que le serveur duplicati peut se connecter au serveur **duplistatus**. Confirmer que le port est correct (Par défaut : `9666`).
- **HTTP 401** : Les Clés API sont requises et l'URL de téléversement manque d'une clé de portée de téléversement valide. Ajouter `?api_key=` comme décrit dans [Clés API](settings/api-keys-settings.md).
- **HTTP 403** : La portée de la clé est incorrecte (une clé de Lecture ne peut pas Téléverser), ou l'hôte duplicati ne figure pas sur la [Liste blanche IP API externe](settings/ip-allowlist-settings.md).
- **HTTP 413** : Le rapport JSON est plus volumineux que la limite de Taille de téléversement (Par défaut 5 Mo). Réduire `--send-http-max-log-lines` ou augmenter la limite dans Paramètres → Clés API.
- **HTTP 429** : La limite de taux de téléversement par IP a été dépassée. Attendre `Retry-After`, ou augmenter les limites si de nombreuses tâches se terminent en même temps.
- **Examiner les journaux duplicati** : Vérifier les erreurs de requête HTTP dans les journaux duplicati.
- **Double rapport** : Si vous envoyez également des rapports de formulaire à [Duplicati Monitoring](https://www.duplicati-monitoring.com/), un Échec ou une erreur HTTP 500 de ce service peut empêcher duplicati d'envoyer le rapport JSON à **duplistatus**. Les URL de formulaire sont envoyées en premier. Voir [Rapports vers duplistatus et Duplicati Monitoring](../installation/duplicati-server-configuration.md#reporting-to-duplistatus-and-duplicati-monitoring).

### Serveurs en double sur le tableau de bord {/* #duplicate-servers-on-the-dashboard */}

Si le même serveur apparaît plus d'une fois sur le tableau de bord, cela se produit le plus souvent après [la collecte des journaux de sauvegarde](collect-backup-logs.md), ou après la réinstallation ou la mise à niveau du serveur duplicati.

**Causes :**

- **`machine_id` modifié** : Lorsque vous réinstallez ou mettez à niveau duplicati, le `machine_id` du serveur peut changer, et **duplistatus** le traite alors comme un nouveau serveur.
- **Bug de l'API duplicati** : Dans les versions plus récentes de duplicati, il existe un bug où certains points de terminaison de l'API mélangent l'identifiant `identity` et le `machine_id`. Cette incohérence amène **duplistatus** à enregistrer le même serveur sous des identifiants différents, générant des Serveurs en double.

**Correction :**

1.  Sur le **Serveur duplicati**, effectuez **l'une** des opérations suivantes :
    - Modifier les fichiers `identity.txt` et `machineid.txt` afin que les deux fichiers contiennent le **même** identifiant ; ou
    - Ouvrir **duplicati → Paramètres → Options avancées → Machine-id** et définir une valeur (elle est pré-remplie — acceptez simplement la valeur suggérée).
2.  **Redémarrer** le serveur duplicati pour que la modification prenne effet.
3.  Dans **duplistatus**, consolider les entrées en double en utilisant [Paramètres → Maintenance de la base de données → Fusionner les serveurs en double](settings/database-maintenance.md#merge-duplicate-servers).

### Les notifications ne fonctionnent pas (Détails) {/* #notifications-not-working-detailed */}

Si les notifications ne sont pas envoyées ou reçues :

- **Vérifier la Configuration NTFY** : S'assurer que l'URL NTFY et le sujet sont corrects. Utiliser le bouton **Envoyer une notification de test** pour tester.
- **Vérifier la connectivité réseau** : Vérifier que **duplistatus** peut atteindre votre serveur NTFY. Examiner les paramètres du pare-feu si nécessaire.
- **Vérifier les paramètres de notification** : Confirmer que les notifications sont Activé pour les sauvegardes concernées.

### Versions disponibles non affichées {/* #available-versions-not-appearing */}

Si les versions de sauvegarde ne s'affichent pas sur le tableau de bord ou la page Détails :

- **Vérifier la Configuration de duplicati** : Assurez-vous que `send-http-log-level=Information` et `send-http-max-log-lines=500` sont configurés dans les options avancées de duplicati. duplicati conserve les N premières lignes de journal. Si la liste des versions est toujours manquante, augmentez la limite ou utilisez `0` lorsque vous n'envoyez pas également de rapports à la Surveillance des sauvegardes. Le **nombre** de versions peut toujours apparaître à partir des statistiques JSON lorsque la liste détaillée est manquante. Voir [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).
- **duplicati 2.4.1.0 et ultérieur** : Si le nombre est présent et que la liste des Horodatage est vide, les lignes de rétention peuvent avoir été remplacées par `-redacted-`. Voir [Version list empty after Duplicati 2.4.1.0](#version-list-empty-after-duplicati-2410).

### Liste des versions vide après duplicati 2.4.1.0 {/* #version-list-empty-after-duplicati-2410 */}

Si le nombre de versions disponibles s'affiche toujours mais que la liste des Horodatage est vide après la mise à niveau de duplicati vers la version 2.4.1.0 ou ultérieure :

- Ouvrez un journal de sauvegarde récent dans **duplistatus**. Les lignes `Backups to consider:`, `Time frames and intervals pairs:` et `All backups to delete:` affichent `-redacted-` au lieu des dates.
- Sur ce Serveur duplicati, ouvrez **Paramètres → Options Par défaut** (ou les options avancées de la sauvegarde) et Ajouter `--allow-paths-in-log-messages=true`. Laissez `--reduced-reporting` non défini, car cette option supprime le texte du message.
- Exécutez à nouveau la sauvegarde. Le rapport suivant remplira la liste. Les rapports déjà stockés restent expurgés.

Cette option envoie également les chemins de fichiers locaux à partir des Avertissements et Erreurs dans le rapport HTTP. Voir [Log lines and available versions](../installation/duplicati-server-configuration.md#log-lines-and-available-versions).

### Alertes de Sauvegarde en retard ne fonctionnant pas {/* #overdue-backup-alerts-not-working */}

Si les Notifications de sauvegarde en retard ne sont pas envoyées :

- **Vérifier la Configuration en retard** : Confirmez que la Surveillance des sauvegardes est Activé pour la sauvegarde. Vérifiez l'Intervalle prévu et les paramètres de tolérance.
- **Vérifier la fréquence des notifications** : Si réglé sur **Une fois**, les alertes ne sont envoyées qu'une seule fois par événement en retard.
- **Vérifier le service Cron** : Assurez-vous que le service cron qui surveille les sauvegardes en retard fonctionne correctement. Vérifiez les Journaux de l'application pour détecter les Erreurs. Vérifiez que le service cron est accessible sur le Port configuré (Par défaut : `8667`).

### Collecter les journaux de sauvegarde ne fonctionne pas {/* #collect-backup-logs-not-working */}

Si la collecte manuelle des journaux de sauvegarde échoue :

- **Vérifier l'Accès serveur duplicati** : Vérifiez que le Nom d'hôte et le Port du serveur duplicati sont corrects. Confirmez que l'accès à distance est Activé dans duplicati. Assurez-vous que le Mot de passe d'authentification est correct.
- **Vérifier la connectivité réseau** : Tester la connectivité depuis **duplistatus** vers le serveur duplicati. Confirmez que le Port du serveur duplicati est accessible (Par défaut : `8200`).
  Par exemple, si vous utilisez Docker, vous pouvez utiliser `docker exec -it <container-name> /bin/sh` pour accéder à la ligne de commande du conteneur et exécuter des outils réseau comme `ping` et `curl`.

    ```bash
    docker exec -it duplistatus /bin/sh
    ping duplicati-server.local
    curl -I http://duplicati-server.local:8200
    ```

Vérifiez également la configuration DNS à l'intérieur du conteneur (voir plus sur [DNS Configuration for Podman Containers](../installation/installation.md#configuring-dns-for-podman-containers))

- Sur **duplicati 2.4 et ultérieur**, `/api/v1/systeminfo` liste `machine-id` avec une valeur Par défaut vide et `/api/v1/serversettings` n'expose `--machine-id` que lorsqu'il est explicitement remplacé. **Configurer un nouveau serveur** et **Collecter les journaux de sauvegarde** lisent `--machine-id` depuis les Paramètres du serveur lorsqu'ils sont présents ; sinon, ils enregistrent le serveur avec un identifiant provisoire (`pending-*`) sous son `MachineName` signalé et le remplacent automatiquement par le véritable `machine-id` de duplicati lors de l'arrivée du premier Téléverser de Sauvegarde.

### Mise à niveau depuis une version antérieure (avant 0.9.x) et impossible de se connecter {/* #upgrade-from-an-earlier-version-before-09x-and-cant-login */}

**duplistatus** nécessite une authentification utilisateur depuis la version 0.9.x. Un compte `admin` par défaut est créé automatiquement lors de l'installation de l'application pour la première fois ou lors d'une mise à niveau depuis une version antérieure : 
    - Nom d'utilisateur : `admin`
    - Mot de passe : `Duplistatus09`

Vous pouvez créer des comptes Utilisateurs supplémentaires dans [Settings > Users](settings/user-management-settings.md) après la première Connexion.

### Mot de passe Administration perdu ou compte Verrouillé {/* #lost-admin-password-or-locked-out */}

Si vous avez perdu votre Mot de passe d'administrateur ou si votre compte a été Verrouillé (vous pouvez toujours ouvrir `/login`) :

- **Utiliser le script de récupération Administration** : Voir le guide [Admin Account Recovery](admin-recovery.md) pour obtenir des instructions sur la récupération de l'accès administrateur dans les environnements Docker.
- **Vérifier l'accès au conteneur** : Assurez-vous d'avoir un accès Docker exec au conteneur pour exécuter le script de récupération.

Si le navigateur affiche **Access denied** (HTTP 403) avant la connexion, il s'agit d'un [IP allowlist lockout](#locked-out-by-ip-allowlist), et non d'un mot de passe oublié. Le script de récupération Administration ne peut pas le contourner.

### Verrouillé par la Liste blanche IP {/* #locked-out-by-ip-allowlist */}

Si Paramètres → [Liste blanche IP](settings/ip-allowlist-settings.md) est Activé avec un CIDR manquant ou incorrect, le proxy rejette la requête avant l'authentification. Symptômes typiques :

- Les pages (`/`, `/login`, `/settings`, …) renvoient un texte brut **Access denied** (HTTP 403).
- Les API de session et d'Administration renvoient un JSON `{ "errorCode": "IP_NOT_ALLOWED" }`.
- `/api/health` et `/api/ping` renvoient également une erreur 403 depuis une IP non listée lorsque l'une ou l'autre liste blanche est activée. Elles répondent toujours depuis le loopback. Les cookies de connexion ne sont d'aucune aide.

Pour confirmer que l'application est opérationnelle pendant un verrouillage, exécutez la sonde depuis l'intérieur du conteneur (le loopback est toujours autorisé) :

```bash
docker exec duplistatus curl -sf http://127.0.0.1:9666/api/ping
```

Le chemin d'enregistrement tente d'éviter cela : vous ne pouvez pas activer la liste **Administration** à moins que votre IP actuelle ne soit déjà dans les CIDR (sauf lors de l'enregistrement depuis le loopback). Vous pouvez toujours vous verrouiller vous-même en utilisant un CIDR qui correspond maintenant mais pas plus tard (VPN, DHCP, autre réseau), en configurant mal les Proxys de confiance, ou en activant la liste depuis `127.0.0.1` / `::1` sans ajouter cette adresse.

Les variables d'environnement remplacent la base de données, vous pouvez donc récupérer l'accès sans l'interface utilisateur. Elles ne réécrivent pas les Paramètres ; un redémarrage est nécessaire pour que le processus les prenne en compte.

**Désactiver la liste Administration** (récupération habituelle) :

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

**Ou la laisser activée et injecter un CIDR qui inclut votre IP actuelle :**

```bash
ADMIN_IP_ALLOWLIST=203.0.113.10/32
```

Redémarrez ensuite l'application :

- **Docker Compose** : définissez les mêmes clés sous `environment` dans `docker-compose.yml` (le fichier inclut des exemples commentés) et recréez le conteneur de l'application. `docker exec` ne modifie pas les variables d'environnement d'un conteneur en cours d'exécution.
- **Local / systemd** : exportez la variable dans l'environnement du service et redémarrez le processus Next.js (pas seulement le service cron).

Une fois que vous pouvez à nouveau ouvrir l'interface utilisateur :

1. Connexion et correction des CIDR et des Proxys de confiance dans Paramètres → Liste blanche IP.
2. Supprimez le remplacement de l'environnement afin que les Paramètres soient à nouveau la source de vérité.

La liste blanche de l'**API externe** (`/api/upload`, `/api/summary`, `/api/lastbackup*`) ne verrouille pas le tableau de bord. Récupérez-la de la même manière avec `EXTERNAL_API_IP_ALLOWLIST_ENABLED=false` ou `EXTERNAL_API_IP_ALLOWLIST`. Si les téléchargements duplicati échouent avec une erreur HTTP 403 après avoir activé cette liste, consultez [New Backups Not Showing](#new-backups-not-showing). La récupération des Proxys de confiance utilise `IP_TRUSTED_PROXIES` (une valeur non vide implique également trust-proxy).

Voir [IP Allowlist](settings/ip-allowlist-settings.md#environment-overrides) et [Environment Variables](../installation/environment-variables.md).

### Sauvegarde de la base de données et migration {/* #database-backup-and-migration */}

Quand vous migrez depuis des versions précédentes ou créez une Sauvegarde de la base de données :

**Si vous utilisez la version 1.2.1 ou ultérieure :**
- Utilisez la fonction de sauvegarde de la base de données intégrée dans [Paramètres → Maintenance de la base de données](user-guide/settings/database-maintenance.md)
- Sélectionnez votre format préféré (.db ou .sql) et cliquez sur **Télécharger la sauvegarde**
- Le fichier de sauvegarde sera téléchargé sur votre ordinateur
- Voir [Database Maintenance](settings/database-maintenance.md#database-backup) pour des instructions détaillées

**Si vous utilisez une version antérieure à 1.2.1 :**
- Vous devrez effectuer une sauvegarde manuelle. Consultez le [Migration Guide](../migration/version_upgrade.md#backing-up-your-database-before-migration) pour plus d'informations.

Si vous rencontrez toujours des problèmes, essayez les étapes suivantes :

1.  **Inspecter les Journaux de l'application** : Si vous utilisez Docker, exécutez `docker logs <container-name>` pour examiner les informations détaillées sur l'Erreur.
2.  **Valider la configuration** : Vérifiez deux fois tous les Paramètres de configuration dans votre outil de gestion de conteneurs (Docker, Portainer, Podman, etc.), y compris les ports, le réseau et les autorisations.
3.  **Vérifier la connectivité réseau** : Confirmez que toutes les connexions réseau sont Stable.
4.  **Vérifier le service Cron** : Assurez-vous que le service cron est en cours d'exécution avec l'application principale. Vérifiez les journaux pour les deux services.
5.  **Consulter la documentation** : Reportez-vous au Guide d'installation et au fichier README pour plus d'informations.
6.  **Signaler des problèmes** : Si le problème persiste, veuillez soumettre un rapport détaillé sur le [dépôt GitHub de duplistatus](https://github.com/wsj-br/duplistatus/issues).

<br/>

# Ressources supplémentaires {/* #additional-resources */}

- **Guide d'installation** : [Guide d'installation](../installation/installation.md)
- **Documentation de duplicati** : [docs.duplicati.com](https://docs.duplicati.com)
- **Documentation de l'API** : [Référence de l'API](../api-reference/overview.md)
- **Dépôt GitHub** : [wsj-br/duplistatus](https://github.com/wsj-br/duplistatus)
- **Guide de développement** : [Guide de développement](../development/setup.md)
- **Schéma de base de données** : [Documentation de la base de données](../development/database)

### Support {/* #support */}
- **Problèmes GitHub** : [Signaler des bugs ou demander des fonctionnalités](https://github.com/wsj-br/duplistatus/issues)
