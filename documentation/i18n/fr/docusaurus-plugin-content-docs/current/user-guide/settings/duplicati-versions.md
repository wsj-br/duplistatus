# Versions de duplicati {/* #duplicati-versions */}

Cette Page affiche les dernières versions de publication de duplicati stockées dans le cache **duplistatus** et permet aux administrateurs de Configurer la fréquence à laquelle ces versions sont actualisées depuis GitHub.

![Versions de duplicati](../../assets/screen-settings-duplicati-versions.png)

Le cache est utilisé par le [tableau de bord](../dashboard.md#duplicati-server-version) et la page [Serveurs](server-settings.md) pour colorer la version de chaque serveur et indiquer si elle est actuelle ou obsolète.

## Dernières versions du canal {/* #latest-channel-versions */}

Le tableau liste la dernière version mise en cache pour chaque canal duplicati :

| Canal        | Description                                      |
|:---------------|:-------------------------------------------------|
| **Stable**     | Dernière version stable                            |
| **Bêta**       | Dernière version bêta                              |
| **Expérimental** | Dernière version expérimentale                    |
| **Canary**     | Dernière version canary                            |

L'heure de la dernière mise à jour réussie depuis GitHub est affichée au-dessus du tableau. Si un canal n'a pas encore été trouvé, ou si le cache n'a jamais été mis à jour, la page indique que la version est Indisponible.

Les administrateurs peuvent cliquer sur **Mettre à jour maintenant** pour récupérer immédiatement les dernières versions. Cela ne nécessite pas que le service cron soit en cours d'exécution. Si GitHub est inaccessible, **duplistatus** conserve le cache Précédent.

## Planification de la vérification de version {/* #version-check-schedule */}

**Afficher la version sur le tableau de bord** active ou désactive le badge de version dans la vue carte du [tableau de bord](../dashboard.md#duplicati-server-version). Le tableau du tableau de bord affiche toujours la colonne **Version**. Elle est Activé par défaut et est également disponible dans les [Paramètres d'affichage](display-settings.md). Il s'agit d'une préférence d'affichage par Utilisateur.

Les administrateurs peuvent choisir la fréquence à laquelle **duplistatus** vérifie sur GitHub la présence de nouvelles versions de duplicati :

| Intervalle           | Exécutions                                                         |
|:-------------------|:-------------------------------------------------------------|
| **Une fois par jour**     | Une fois à l'heure de début configurée                            |
| **Toutes les 12 heures** | À l'heure de début et 12 heures plus tard                         |
| **Toutes les 6 heures**  | À l'heure de début et toutes les 6 heures par la suite               |

L'heure de début est choisie dans le fuseau horaire de votre navigateur à l'aide du même contrôle d'heure compact que le Résumé quotidien. Choisissez n'importe quelle heure `HH:mm`. **duplistatus** stocke cette valeur en UTC et le service cron exécute la vérification en UTC.

Exemples :

- Quotidien avec une heure de début à 06:00 s'exécute à 06:00.
- Quotidien avec une heure de début à 06:30 s'exécute à 06:30.
- Toutes les 12 heures avec une heure de début à 08:15 s'exécute à 08:15 et 20:15.
- Toutes les 6 heures avec une heure de début à 02:45 s'exécute à 02:45, 08:45, 14:45 et 20:45.

Au démarrage, **duplistatus** actualise également le cache s'il est plus ancien que l'intervalle sélectionné (24 heures, 12 heures ou 6 heures), y compris sur une nouvelle base de données vide. Les échecs transitoires de GitHub tels que HTTP 504 font l'objet d'une nouvelle tentative. Les actualisations en Échec conservent les dernières versions mises en cache.

Les Utilisateurs réguliers peuvent voir les versions mises en cache et le planning, et peuvent basculer **Afficher la version sur le tableau de bord** sur Activé ou Désactivé. Seuls les administrateurs peuvent modifier l'intervalle, l'Heure de début ou forcer une mise à jour.

:::note
La modification du planning écrit une entrée `duplicati_version_check_updated` dans le [Journal d'audit](audit-logs-viewer.md). Les mises à jour GitHub réussies et en Échec sont enregistrées en tant que `duplicati_version_refresh` avec un déclencheur de `startup`, `cron` ou `manual`.
:::
