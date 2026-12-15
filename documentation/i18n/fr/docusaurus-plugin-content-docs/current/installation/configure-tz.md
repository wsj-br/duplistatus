# Fuseau horaire {/* #timezone */}

La date et l'heure de l'interface utilisateur de l'application seront affichées en fonction des paramètres du navigateur. La journalisation utilise toujours la variable d'environnement `TZ`. Les notifications de Résumé quotidien utilisent le fuseau horaire IANA enregistré dans [Paramètres → Résumé quotidien](../user-guide/settings/daily-summary-settings.md), et non `TZ`. Les autres horodatages de notification qui ne concernent pas le Résumé quotidien suivent toujours `TZ`.

La valeur Par défaut est `TZ=Europe/London` si cette variable d'environnement est Non défini.

:::note
Les paramètres de Langue et de locale (formats de Nombre et de Date) pour les notifications peuvent être configurés dans les [Paramètres → Modèles](../user-guide/settings/notification-templates.md).
:::

## Configuration du fuseau horaire {/* #configuring-the-timezone */}

La date et l'heure de l'interface utilisateur de l'application seront affichées en fonction des paramètres du navigateur. La journalisation utilise toujours la variable d'environnement `TZ`. Les notifications de Résumé quotidien utilisent le fuseau horaire IANA enregistré dans [Paramètres → Résumé quotidien](../user-guide/settings/daily-summary-settings.md), et non `TZ`. Les autres horodatages de notification qui ne concernent pas le Résumé quotidien suivent toujours `TZ`.

La valeur Par défaut est `TZ=Europe/London` si cette variable d'environnement est Non défini.

Par exemple, pour changer le fuseau horaire pour São Paulo, Ajouter ces lignes au `compose.yml` dans le répertoire `duplistatus` :

```yaml
environment:
  - TZ=America/Sao_Paulo
```

ou passez la variable d'environnement dans la ligne de commande (Docker ou Podman) :

```bash
  --env TZ=America/Sao_Paulo
```

### Utilisation de votre configuration Linux {/* #using-your-linux-configuration */}

Pour obtenir la configuration de votre hôte Linux, vous pouvez exécuter :

```bash
echo TZ=\"$(</etc/timezone)\"
```

### Liste des fuseaux horaires {/* #list-of-timezones */}

Vous pouvez trouver une liste des fuseaux horaires ici : [Wikipedia : Liste des fuseaux horaires de la base de données tz](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)
