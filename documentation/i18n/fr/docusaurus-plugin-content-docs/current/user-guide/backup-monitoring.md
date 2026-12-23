import { ZoomMermaid } from '@site/src/components/ZoomMermaid';

# Surveillance des sauvegardes {/* #backup-monitoring */}

La fonctionnalité de surveillance des sauvegardes vous permet de suivre et d'être alerté en cas de sauvegardes en retard. Les notifications peuvent être envoyées via NTFY ou E-mail.

Dans l'interface utilisateur, les sauvegardes en retard sont affichées avec une icône d'avertissement. Survoler l'icône affiche les détails de la sauvegarde en retard, y compris l'horodatage de la dernière sauvegarde, l'heure de sauvegarde prévue, la période de tolérance et l'heure de la prochaine sauvegarde prévue.

## Processus de vérification des retards {/* #overdue-check-process */}

**Comment ça fonctionne :**

| **Étape** | **Valeur**                  | **Description**                                   | **Exemple**        |
|:--------:|:---------------------------|:--------------------------------------------------|:-------------------|
|    1     | **Dernière sauvegarde**            | L'horodatage de la dernière sauvegarde réussie.      | `2024-01-01 08:00` |
|    2     | **Intervalle prévu**      | La fréquence de sauvegarde configurée.                  | `1 day`            |
|    3     | **Calcul de la prochaine sauvegarde** | **Dernière sauvegarde** + **Intervalle prévu**           | `2024-01-02 08:00` |
|    4     | **Tolérance**              | La période de grâce configurée (Heure supplémentaire autorisée). | `1 hour`           |
|    5     | **Prochaine sauvegarde prévue**   | **Calcul de la prochaine sauvegarde** + **Tolérance**        | `2024-01-02 09:00` |

Une sauvegarde est considérée comme **en retard** si l'heure actuelle est postérieure à l'heure de la **Prochaine sauvegarde prévue**.

<ZoomMermaid>

```mermaid
gantt
    title Backup Schedule Timeline with Tolerance
    dateFormat  YYYY-MM-DD HH:mm
    axisFormat %m/%d %H:%M

    Last Backup Received    :done, last-backup, 2024-01-01 08:00, 0.5h

    Interval                :active, interval, 2024-01-01 08:00, 24h
    Calculated Next Backup                :milestone, expected, 2024-01-02 08:00, 0h
    Tolerance Period        :active, tolerance period, 2024-01-02 08:00, 1h

    Expected Next Backup               :milestone, adjusted, 2024-01-02 09:00, 0h

    Check 1 : milestone, deadline, 2024-01-01 21:00, 0h
    Check 2 : milestone, deadline, 2024-01-02 08:30, 0h
    Check 3 : milestone, deadline, 2024-01-02 10:00, 0h

```

</ZoomMermaid>

**Exemples basés sur la chronologie ci-dessus :**

- À `2024-01-01 21:00` (🔹Vérification 1), la sauvegarde est **à l'heure**.
- À `2024-01-02 08:30` (🔹Vérification 2), la sauvegarde est **à l'heure**, car elle se situe toujours dans la période de tolérance.
- À `2024-01-02 10:00` (🔹Vérification 3), la sauvegarde est **en retard**, car cela intervient après l'heure de la **Prochaine sauvegarde prévue**.

## Vérifications périodiques {/* #periodic-checks */}

**duplistatus** effectue des vérifications périodiques des sauvegardes en retard à des intervalles configurables. L'intervalle Par défaut est de 10 minutes, mais vous pouvez le Configurer dans [Paramètres → Surveillance des sauvegardes](settings/backup-monitoring-settings.md).

## Configuration automatique {/* #automatic-configuration */}

Lorsque vous collectez les journaux de sauvegarde depuis un serveur Duplicati, **duplistatus** effectue automatiquement les actions suivantes :

- Extrait le planning de sauvegarde de la Configuration de duplicati
- Met à jour les intervalles de surveillance des sauvegardes pour qu'ils correspondent exactement
- Synchronise les Jours autorisés et les heures planifiées
- Préserve vos préférences de notification

:::tip
Pour de meilleurs résultats, collectez les journaux de sauvegarde après avoir modifié les intervalles des tâches de sauvegarde sur votre serveur duplicati. Cela garantit que **duplistatus** reste synchronisé avec votre configuration Actuel.
:::

Consultez la section [Paramètres de Surveillance des sauvegardes](settings/backup-monitoring-settings.md) pour obtenir des options de configuration détaillées.
