# Configuration de la sécurité {/* #security-configuration */}

La sécurisation de **duplistatus** en production s'effectue par couches, et chaque couche est facultative. Chaque fonctionnalité décrite ici est désactivée par défaut, ainsi une nouvelle installation reste fonctionnelle jusqu'à ce que vous choisissiez de l'activer. Il existe trois couches indépendantes :

- **Clés API** — secrets à portée définie pour les API externes de téléversement et de lecture ; généralement l'étape initiale la plus simple dans un homelab
- **Listes d'autorisation IP** — restrictions CIDR sur l'interface d'administration, les API externes, ou les deux
- **Reverse proxy HTTPS** — trafic chiffré, avec le port `9666` maintenu hors de l'internet public

## Ordre recommandé {/* #recommended-order */}

1. Gardez le `9666` hors de l'internet public : liez l'application à localhost ou à un réseau privé.
2. Créez des [Clés API](#api-keys) et activez **Exiger des clés API pour les API externes**. Cela fonctionne sans proxy inverse et constitue l'étape initiale la plus simple.
3. Servez **duplistatus** via un [proxy inverse avec HTTPS](#https-with-a-reverse-proxy).
4. Ajouter l'adresse de connexion du proxy aux **Proxys de confiance** (ou `IP_TRUSTED_PROXIES`) si vous avez l'intention d'utiliser des listes d'autorisation.
5. Activez éventuellement les [Liste blanche IP](#ip-allowlist) d'administration et externes, en utilisant l'**IP détectée** et les suggestions d'IP récentes pour éviter de bloquer votre propre accès.

## Restreindre l'accès avec des clés API et des listes blanches IP {/* #restrict-access-with-api-keys-and-ip-allowlists */}

Ces deux fonctionnalités des Paramètres limitent qui peut accéder au tableau de bord et aux API de données externes. Elles sont indépendantes : quand les deux sont activées, une requête doit passer **les deux** vérifications.

### Clés API {/* #api-keys */}

Les [Clés API](../user-guide/settings/api-keys-settings.md) sont la protection la plus simple à Ajouter, surtout dans un homelab. Créez des secrets délimités pour les téléchargements duplicati et les widgets Homepage, puis exigez-les — aucune planification de proxy inverse ou de CIDR n'est nécessaire.

| Portée | Points de terminaison |
|-------|-----------|
| Téléverser | `POST /api/upload` |
| Lecture | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Créez au moins une clé de téléversement et une clé de lecture **avant** d'activer **Exiger des clés API pour les API externes**. Sinon, les téléversements Duplicati et les widgets Homepage cessent de fonctionner dès que l'interrupteur est activé.

duplicati ne peut pas inclure d'en-têtes personnalisés dans ses requêtes, vous devez donc fournir sa clé API en ajoutant `?api_key=…` à l'URL du rapport. Notez que l'utilisation de la chaîne de requête expose la clé API dans les journaux d'accès du proxy inverse. Pour les autres clients prenant en charge les en-têtes personnalisés, il est recommandé d'utiliser l'en-tête `X-Api-Key` ou l'en-tête `Authorization: Bearer` pour plus de sécurité.

La limite de taille de téléversement et les limites de débit par IP sur la même page Paramètres s'appliquent même lorsque les clés sont facultatives. Les clés API protègent uniquement les API de données externes ; elles ne restreignent pas l'interface d'administration, qui est protégée par la connexion et, éventuellement, par la liste blanche IP d'administration.

### Liste blanche IP {/* #ip-allowlist */}

[Liste blanche IP](../user-guide/settings/ip-allowlist-settings.md) fournit deux listes CIDR distinctes, toutes deux désactivées par défaut :

- **Interface d'administration** — pages, connexion, CSRF et API de session
- **API externes** — `/api/upload`, `/api/summary` et `/api/lastbackup*`
- **Santé et ping** — `/api/health` et `/api/ping` restent publics quand les deux listes sont désactivées. Quand l'une ou l'autre liste est activée, elles acceptent le loopback plus les CIDR de la liste d'administration **ou** externe, et les clients non-loopback sont soumis à une limitation de débit. Les limites au niveau de l'application n'arrêtent pas un flux de connexions volumétrique ; ajouter `limit_req` / Caddy `rate_limit` sur le proxy inverse si l'instance est exposée à Internet.

Avant d'activer l'une ou l'autre liste, vérifiez **IP détectée** dans **Paramètres → Liste blanche IP** et comparez **IP du pair** avec **Autoriser l'IP**. Utilisez **Ajouter l'IP actuelle** ou les suggestions d'IP récentes pour ne pas vous verrouiller. Les étapes de récupération se trouvent dans [Verrouillé par la liste blanche IP](../user-guide/troubleshooting.md#locked-out-by-ip-allowlist).

Si **duplistatus** se trouve derrière un proxy inverse, configurez d'abord les **Proxys de confiance** (voir [Trusted proxies for IP allowlists](#trusted-proxies-for-ip-allowlists) ci-dessous). Sans cela, les décisions de la liste d'autorisation sont prises en fonction de l'adresse du proxy plutôt que de celle du client.

## HTTPS avec un proxy inverse {/* #https-with-a-reverse-proxy */}

Pour les déploiements en production, servez **duplistatus** via HTTPS derrière un proxy inverse. Les exemples ci-dessous couvrent deux options populaires.

### Option 1 : Nginx avec Certbot (Let's Encrypt) {/* #option-1-nginx-with-certbot-lets-encrypt */}

[Nginx](https://nginx.org/) est un serveur Web largement utilisé qui peut agir en tant que proxy inverse, et [Certbot](https://certbot.eff.org/) émet des certificats TLS gratuits depuis Let's Encrypt.

**Prérequis :**

- Un nom de domaine dont l'enregistrement DNS A (ou AAAA) pointe vers votre Serveur
- Nginx installé sur votre Système
- Certbot installé pour votre système d'exploitation

**Étape 1 : Installer Nginx et Certbot**

Sur Ubuntu/Debian :

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

**Étape 2 : Créer la configuration Nginx**

Créez `/etc/nginx/sites-available/duplistatus` :

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Nginx defaults to 1 MB. Keep this at or above database restore (200 MB)
    # and the upload limit on Settings → API Keys (5 MB by default).
    client_max_body_size 256m;

    location / {
        proxy_pass http://localhost:9666;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Cet exemple **écrase** `X-Forwarded-For` et `X-Real-IP` avec `$remote_addr`. N'utilisez pas `$proxy_add_x_forwarded_for` à la place : cela ajoute au contenu Envoyé par le client, laissant des valeurs contrôlées par le client dans un en-tête sur lequel les listes blanches s'appuient.

**Étape 3 : Activer le site et obtenir le certificat**

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/duplistatus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Obtain the TLS certificate
sudo certbot --nginx -d your-domain.com
```

Certbot ajoute les Paramètres TLS à votre configuration Nginx et redirige le HTTP vers le HTTPS. Il installe également un minuteur de renouvellement, que vous pouvez vérifier avec :

```bash
sudo certbot renew --dry-run
```

**Documentation :**

- [Documentation Nginx](https://nginx.org/en/docs/)
- [Documentation Certbot](https://certbot.eff.org/instructions)
- [Documentation Let's Encrypt](https://letsencrypt.org/docs/)

### Option 2 : Caddy {/* #option-2-caddy */}

[Caddy](https://caddyserver.com/) est un serveur Web moderne qui obtient et renouvelle automatiquement les certificats TLS, ce qui élimine la majeure partie du travail de gestion des certificats.

**Prérequis :**

- Un nom de domaine dont l'enregistrement DNS A (ou AAAA) pointe vers votre Serveur
- Caddy installé sur votre Système

**Étape 1 : Installer Caddy**

Suivez le [guide d'installation officiel](https://caddyserver.com/docs/install) pour votre système d'exploitation.

**Step 2: Créer le Caddyfile**

Les installations par paquet lisent `/etc/caddy/Caddyfile`. Définissez son contenu comme suit :

```caddy
your-domain.com {
    reverse_proxy localhost:9666
}
```

La directive `reverse_proxy` de Caddy définit les en-têtes IP du client pour vous. Vous devez toujours répertorier l'adresse de connexion du proxy sous **Proxys de confiance** lors de l'utilisation de listes d'autorisation IP (voir [ci-dessous](#trusted-proxies-for-ip-allowlists)).

**Step 3: Démarrer ou recharger Caddy**

Si vous avez installé Caddy à partir d'un paquet, appliquez la configuration via le service géré :

```bash
sudo systemctl reload caddy
```

Pour exécuter Caddy manuellement à la place — par exemple à partir d'un Caddyfile dans le répertoire Actuel — arrêtez d'abord le service géré pour libérer les ports 80 et 443, puis exécutez :

```bash
sudo caddy run --config Caddyfile
```

Caddy obtient le certificat la première fois qu'il sert le site et le renouvelle avant son expiration.

**Documentation :**

- [Documentation Caddy](https://caddyserver.com/docs/)
- [Guide du proxy inverse Caddy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

### Proxys de confiance pour les listes d'autorisation IP {/* #trusted-proxies-for-ip-allowlists */}

Liez **duplistatus** à localhost ou à un réseau privé afin que le proxy inverse soit le seul écouteur public. Le Port `9666` ne devrait Jamais être accessible depuis Internet.

Quand les [listes d'autorisation IP](../user-guide/settings/ip-allowlist-settings.md) sont Activé, listez le proxy sous **Proxys de confiance** (ou définissez `IP_TRUSTED_PROXIES`). L'application respecte `X-Forwarded-For` et `X-Real-IP` uniquement quand l'adresse de connexion est un proxy de confiance ; sinon, elle les ignore.

- Configurer le proxy pour **remplacer** ces en-têtes par l'adresse du client qui se connecte, comme dans l'exemple Nginx ci-dessus. Ne pas ajouter.
- Quand le proxy s'exécute sur l'hôte et que **duplistatus** s'exécute dans un conteneur, l'**IP du pair** est généralement la passerelle du pont Docker (par exemple `172.17.0.1`). Mettez cette adresse ou ce CIDR dans **Proxys de confiance**, et mettez les vrais CIDR clients dans la liste blanche d'administration ou externe.
- Avant d'activer une liste blanche, ouvrez **Paramètres → Liste blanche IP** et vérifiez l'**IP détectée** : l'**IP du pair** doit être le proxy (ou la passerelle du pont) et l'**Autoriser l'IP** doit être le client. Si l'Autoriser l'IP affiche toujours le proxy, la configuration des proxys de confiance n'est pas encore correcte.

### Après l'activation du HTTPS {/* #after-enabling-https */}

:::info[IMPORTANT]
Mettez à jour la configuration de votre Serveur duplicati pour utiliser l'URL HTTPS :

```bash
--send-http-json-urls=https://your-domain.com/api/upload
```

Ajoutez `?api_key=YOUR_UPLOAD_KEY` si des Clés API sont requises. Sur duplicati antérieur à 2.0.9.106, utilisez `--send-http-url=https://your-domain.com/api/upload` avec `--send-http-result-output-format=Json`. Voir [Configuration du serveur duplicati](duplicati-server-configuration.md).
:::

:::tip

- Remplacez `your-domain.com` par votre propre domaine dans tous les exemples.
- Confirmez que l'enregistrement DNS A (ou AAAA) du domaine pointe vers votre Serveur avant de demander un certificat.
- Les deux options renouvellent les certificats automatiquement : Certbot via son minuteur systemd, Caddy via son gestionnaire de certificats intégré.
- Restreignez le pare-feu de l'hôte au port 443, et gardez `80` et `9666` fermés vers l'extérieur.
:::
