# Configuration de duplicati Server (requis) {/* #duplicati-server-configuration-required */}

Pour que cette application fonctionne correctement, chacun de vos serveurs duplicati doit être configuré pour envoyer des rapports HTTP pour chaque exécution de sauvegarde au serveur **duplistatus**.

Les administrateurs peuvent appliquer cette configuration depuis **duplistatus** : ouvrez **Paramètres → Serveurs**, cliquez sur [Configurer un nouveau serveur](../user-guide/settings/server-settings.md#set-up-new-server), saisissez le Nom d'hôte, le Port et le Mot de passe de duplicati, confirmez l'URL de **duplistatus** et laissez **Collecter les journaux de sauvegarde maintenant** sur Activé si vous souhaitez que l'historique existant soit importé immédiatement. **duplistatus** se connecte à duplicati, écrit les options de rapport pour cette Version de duplicati et enregistre le serveur. Vous pouvez également sélectionner un serveur déjà enregistré pour mettre à jour ses paramètres de rapport.

Pour configurer Duplicati vous-même, appliquez cette configuration à chacun de vos serveurs Duplicati :

1. **Configurer la sauvegarde :** Sur la Page de Configuration de duplicati, sélectionnez **Paramètres** et, dans la section **Par défaut**, incluez les options suivantes.

![Configuration de duplicati](/img/duplicati-options.png)

Remplacez `my.local.server` par le Nom d'hôte ou l'Adresse IP que le serveur duplicati utilise pour atteindre **duplistatus**. Consultez [Duplicati and duplistatus on the same host](#duplicati-and-duplistatus-on-the-same-host) si les deux s'exécutent sur la même machine.

Consultez la documentation de duplicati sur les [HTTP notifications](https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email/sending-http-notifications) pour la référence des options.

### Options recommandées (duplicati 2.0.9.106 et versions ultérieures) {/* #recommended-options-duplicati-209106-and-later */}

`--send-http-json-urls` envoie déjà du JSON, donc `--send-http-result-output-format=Json` n'est pas requis (et est ignoré pour ces URL).

| Option avancée              | Valeur                                    |
    | ---------------------------- | ---------------------------------------- |
    | `send-http-json-urls`        | `http://my.local.server:9666/api/upload` (Ajouter `?api_key=` quand les Clés API sont requises) |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |
    | `allow-paths-in-log-messages` | `true`                                  |

Alternativement, vous pouvez cliquer sur **Modifier** en tant que texte et Copier les lignes ci-dessous, en remplaçant `my.local.server` par votre Adresse du serveur réelle.

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Quand les [API keys](../user-guide/settings/api-keys-settings.md) sont requises, ajoutez la clé de Portée de Téléverser à l'URL :

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
```

duplicati ne peut pas définir d'en-têtes HTTP Personnalisé. Le paramètre de requête est le moyen pris en charge pour envoyer la clé. Les journaux d'accès du proxy inverse contiendront le secret, donc restreignez l'accès en Lecture à ces journaux.

`--send-http-max-log-lines=500` maintient le rapport JSON bien en dessous de la limite de Taille de Téléverser Par défaut de 5 Mo. `--send-http-max-log-lines=0` (illimité) peut dépasser cette limite et renvoyer une erreur HTTP 413. Augmentez la limite dans Paramètres → Clés API si vous avez besoin de rapports plus volumineux.

### Versions de duplicati antérieures {/* #older-duplicati-versions */}

Si votre serveur duplicati est antérieur à la version 2.0.9.106, utilisez l'option d'URL héritée et définissez le format de résultat sur JSON :

| Option avancée                  | Valeur                                    |
    | -------------------------------- | ---------------------------------------- |
    | `send-http-url`                  | `http://my.local.server:9666/api/upload` |
    | `send-http-result-output-format` | `Json`                                   |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |

```bash
--send-http-url=http://my.local.server:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
```

### Lignes de journal et Versions disponibles {/* #log-lines-and-available-versions */}

**Remarques importantes sur les messages envoyés par Duplicati :**

- Si vous omettez `--send-http-log-level=Information`, aucun message de journal ne sera envoyé à **duplistatus**, seules les statistiques le seront. Cela empêchera la **liste** des Versions disponibles de fonctionner.
- La valeur par défaut de Duplicati est `--send-http-max-log-lines=100`. La valeur recommandée est `500`. Duplicati conserve les **premières** N lignes de journal. Les lignes utilisées pour la liste des Versions disponibles (`Backups to consider`) se trouvent généralement dans ces premières centaines de lignes ; `100` est souvent trop peu.
- `--send-http-max-log-lines=0` signifie illimité. N'utilisez cette option que si la liste des versions est toujours manquante et que vous n'envoyez **pas** également de rapports à [Duplicati Monitoring](https://www.duplicati-monitoring.com/). Des journaux illimités peuvent provoquer une erreur HTTP 500 sur ce service pour les grosses Tâches.
- Le **nombre** de Versions disponibles provient toujours des statistiques JSON (`BackupListCount`), même lorsque la liste détaillée des Horodatages est manquante. Si l'icône de liste est grisée, augmentez la limite (ou utilisez `0` lors d'un rapport uniquement vers **duplistatus**).
- Sur Duplicati 2.4.1.0 et versions ultérieures, définissez `--allow-paths-in-log-messages=true`. Sans cela, Duplicati remplace les dates de rétention dans `Backups to consider` par `-redacted-`, et la **liste** des Versions disponibles reste vide. L'option inclut également les chemins de fichiers locaux provenant des Avertissements et des Erreurs dans le rapport HTTP. Laissez `--reduced-reporting` non défini, car cette option supprime le texte du message. `--http-report-status-allow-paths-in-log-messages` s'applique uniquement au rapporteur d'état en direct et laisse le JSON de résultat inchangé. Voir [Version list empty after Duplicati 2.4.1.0](../user-guide/troubleshooting.md#version-list-empty-after-duplicati-2410).

:::tip
Après avoir configuré le Serveur **duplistatus**, utilisez [Collecter les journaux de sauvegarde](../user-guide/collect-backup-logs.md) pour collecter les journaux de sauvegarde de tous vos Serveurs Duplicati.
:::

### Rapports vers duplistatus et Duplicati Monitoring {/* #reporting-to-duplistatus-and-duplicati-monitoring */}

Vous pouvez envoyer des rapports depuis le **même** serveur Duplicati vers **duplistatus** et [Duplicati Monitoring](https://www.duplicati-monitoring.com/) en même temps. **duplistatus** doit recevoir du JSON. Duplicati Monitoring attend des rapports encodés sous forme de formulaire. Ne pointez pas `--send-http-form-urls` vers `/api/upload`.

Sur ce serveur Duplicati, définissez les Options par défaut sur :

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-form-urls=https://www.duplicati-monitoring.com/log/<your-endpoint>
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Remplacez `<your-endpoint>` par l'URL de votre compte Duplicati Monitoring.

- Préférez ces options dédiées. Ne conservez pas non plus `--send-http-url` pointant vers les mêmes destinations, sauf si vous avez encore besoin de l'option héritée.
- `--send-http-log-level` et `--send-http-max-log-lines` s'appliquent à **chaque** Cible HTTP. Vous ne pouvez pas envoyer un journal complet à **duplistatus** et un rapport court à Duplicati Monitoring.
- Utilisez `500`, pas `0`. Si Duplicati Monitoring renvoie toujours une erreur HTTP 500 sur les grosses Tâches, réduisez davantage la limite (ou omettez `Information`) en sachant que la **liste** des versions pourrait être manquante. Si la liste est manquante mais que Monitoring fonctionne, augmentez la limite. Alternativement, ne rapportez qu'à **duplistatus** pour ces Tâches.

:::caution
Si une Cible HTTP échoue (panne ou erreur HTTP 500), Duplicati peut ne pas envoyer les rapports restants. Les URL de formulaire sont envoyées en premier, puis les URL JSON. Une panne ou une erreur 500 de Duplicati Monitoring peut donc bloquer le rapport JSON vers **duplistatus**.
:::

[Collecter les journaux de sauvegarde](../user-guide/collect-backup-logs.md) ne dépend pas des rapports HTTP. Utilisez-le pour récupérer une exécution qui n'a pas été reçue.

### Duplicati et duplistatus sur le même hôte {/* #duplicati-and-duplistatus-on-the-same-host */}

L'URL de Téléverser doit être accessible **depuis le processus Duplicati**, et non depuis votre navigateur.

- **Duplicati sur l'hôte, duplistatus dans Docker avec le Port `9666` Publié :** `http://127.0.0.1:9666/api/upload` (ou l'IP LAN de l'hôte).
- **Les deux dans Docker sur un réseau partagé :** `http://duplistatus:9666/api/upload` (le service Compose ou le nom du conteneur). `localhost` à l'intérieur du conteneur Duplicati est ce conteneur, pas **duplistatus**.
- **Proxy inverse HTTPS sur le même hôte :** utilisez l'URL HTTPS publique comme dans [Security Configuration](security-configuration.md).

Collecter les journaux de sauvegarde fonctionne dans la direction opposée : depuis le conteneur **duplistatus**, `localhost:8200` n'est pas Duplicati sur l'hôte. Utilisez l'IP de l'hôte, `host.docker.internal` (Docker Desktop, ou un hôte supplémentaire que vous avez configuré), ou le nom du conteneur Duplicati.

2. **Optionnel - Autoriser l'accès à l'interface distante :** Si vous souhaitez accéder à l'interface web de duplicati directement depuis les liens du tableau de bord **duplistatus**, effectuez une Connexion sur [l'interface utilisateur de Duplicati](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui), sélectionnez **Paramètres**, et autorisez l'accès distant, en incluant une liste de noms d'hôtes (ou utilisez `*`). Si vous ignorez cette étape, **duplistatus** recevra toujours les rapports de Sauvegarde, mais les liens directs vers l'interface utilisateur de duplicati ne fonctionneront pas.

:::info
Si vous n'activez pas l'accès à distance dans duplicati, les liens dans **duplistatus** pour accéder à l'__interface utilisateur de duplicati__ ne fonctionneront pas.
:::

![**Paramètres** de duplicati](/img/duplicati-settings.png)

:::caution
N'activez l'accès à distance que si votre serveur duplicati est protégé par un réseau sécurisé (par exemple, VPN, réseau local privé ou règles de pare-feu). Exposer l'interface de duplicati à l'Internet public sans mesures de sécurité appropriées pourrait entraîner un accès non autorisé.

Il est recommandé d'utiliser Tailscale, Headscale, NetBird, ZeroTier, Nebula, Twingate, Pritunl, Cloudflare Access, Wireguard ou des solutions similaires pour accéder en toute sécurité à vos serveurs depuis l'extérieur de votre réseau local.
:::
