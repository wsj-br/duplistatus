# Liste blanche IP {/* #ip-allowlist */}

Les administrateurs peuvent restreindre l'accès à l'Interface d'administration et aux API externes. Les deux listes sont indépendantes. Les deux sont Désactivé par défaut.

![Liste blanche IP](../../assets/screen-settings-ip-allowlist.png)

L'application lit l'adresse du pair TCP à partir d'un en-tête interne défini par `scripts/peer-ip.cjs`. Un client ne peut pas usurper cet en-tête. **IP détectée** affiche l'**IP du pair** TCP et l'**Autoriser l'IP** utilisée pour les décisions d'accès (elles correspondent sauf si les en-têtes de proxy de confiance s'appliquent).

Les requêtes refusées renvoient une erreur HTTP 403 (`IP_NOT_ALLOWED` sur les chemins d'API). Elles ne sont pas écrites dans le Journal d'audit. Une ligne `console.warn` limitée en débit est émise vers la sortie standard de l'application (par exemple `docker logs`) — au plus un journal par IP client et par surface (administration, externe ou sonde) par minute, et dix par heure — afin que les scanners ne puissent pas inonder les journaux.

## Proxys de confiance {/* #trusted-proxies */}

Activer **Faire confiance aux en-têtes du proxy inverse** uniquement lorsque duplistatus n'est pas accessible autrement que par un proxy inverse qui **écrase** `X-Forwarded-For` / `X-Real-IP` (ne pas ajouter). Ajoutez chaque CIDR de proxy avec **Ajouter** (ou collez une liste séparée par des virgules ou des retours à la ligne). Les entrées apparaissent sous forme de jetons amovibles. Lorsque le pair TCP n'est pas dans cette liste, les en-têtes transférés sont ignorés.

## Interface d'administration {/* #admin-interface */}

Quand Activé, les pages, la connexion, le CSRF et les API de session n'acceptent que les CIDR listés. Ajoutez des entrées avec **Ajouter** ; votre **Autoriser l'IP** actuelle est marquée **IP actuelle** lorsqu'elle est dans la liste. **127.0.0.1** et **::1** sont inclus Par défaut et ne peuvent pas être supprimés. **Ajouter l'IP actuelle** et les **IP de connexion administrateur récentes** (depuis le Journal d'audit) proposent des suggestions rapides. Vous ne pouvez pas activer cette liste à moins que votre IP actuelle ne soit déjà incluse (ou que vous vous connectiez depuis le loopback). Un verrouillage peut être récupéré avec :

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

ou en ajoutant votre CIDR à `ADMIN_IP_ALLOWLIST`. Les étapes de récupération complètes (recréation Docker, puis correction des Paramètres et suppression du remplacement) se trouvent dans [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist).

## API externes {/* #external-apis */}

Quand Activé, `/api/upload`, `/api/summary` et `/api/lastbackup*` n'acceptent que les CIDR listés.

`/api/health` et `/api/ping` ne sont pas sur la liste externe seule (le ping du tableau de bord provient de l'IP de l'interface d'administration). Lorsque **l'une ou l'autre** liste blanche est activée, ces sondes acceptent le loopback (`127.0.0.1`, `::1`) et les CIDR de la liste **administration ou externe**. Les IP non listées reçoivent une erreur HTTP 403. Lorsque les deux listes sont Désactivé, les sondes restent publiques.

Les requêtes de sonde hors loopback sont également limitées en débit (HTTP 429, `PROBE_RATE_LIMITED`) : `/api/ping` 60/minute et 600/heure ; `/api/health` 30/minute et 120/heure. Les vérifications Docker dans le conteneur atteignent localhost et ne sont jamais limitées. Les limites au niveau de l'application n'arrêtent pas une inondation de connexions volumétriques ; gérez cela sur le proxy inverse.

Cette liste est la protection à utiliser lorsque les Clés API ne sont pas requises. Ajoutez les CIDR sous forme de jetons comme pour la liste d'administration. **127.0.0.1** et **::1** sont inclus Par défaut et ne peuvent pas être supprimés. Les **IP sources d'envoi récentes** issues du Journal d'audit sont proposées comme suggestions d'ajout rapide.

Si cette liste blanche et les Clés API sont toutes deux requises, une requête doit réussir **les deux**.

## Remplacements d'environnement {/* #environment-overrides */}

| Variable | Objectif |
|----------|---------|
| `IP_TRUSTED_PROXIES` | CIDR des proxys de confiance séparés par des virgules (implique également trust-proxy) |
| `ADMIN_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `ADMIN_IP_ALLOWLIST` | CIDR séparés par des virgules |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `EXTERNAL_API_IP_ALLOWLIST` | CIDR séparés par des virgules |

Les valeurs d'environnement remplacent celles de la base de données, ce qui permet de récupérer l'accès en cas de verrouillage sans passer par l'interface utilisateur.
