# Surveillance des sauvegardes {/* #backup-monitoring */}

![Alertes de sauvegarde](../../assets/screen-settings-monitoring.png)

## Filtrage des serveurs {/* #server-filtering */}

**Afficher le groupe** apparaît lorsqu'au moins un groupe contient un serveur. Il propose **Tous les groupes**, chaque groupe possédant un serveur visible, et **Non groupé** lorsque certains serveurs visibles n'ont pas de groupe. Les groupes vides sont omis. Jusque-là, la page reste une liste simple. **Tous les groupes** affiche un en-tête réductible pour chaque groupe. Réduire un groupe ou modifier le filtre conserve les modifications de surveillance non enregistrées.

La liste des serveurs sur cette page peut également être filtrée à l'aide du champ de filtre.

Quand **Résumé quotidien** est Activé, la détection des éléments en retard se poursuit, mais l'e-mail pour les éléments en retard envoyé au destinataire par défaut de l'E-mail est supprimé. Les destinations d'e-mail supplémentaires continuent de recevoir les événements correspondants (le retard compte comme un Avertissement). Voir [Résumé quotidien](daily-summary-settings.md).

**Correspondances du filtre :**
- ID du serveur
- URL du serveur
- Noms des tâches de sauvegarde

Cela permet de localiser rapidement des serveurs ou des sauvegardes spécifiques dans les paramètres de surveillance lors de la gestion de nombreux systèmes.

## Configurer les paramètres de Surveillance des sauvegardes {/* #configure-per-backup-monitoring-settings */}

-  **Nom du serveur** : Le nom du serveur à surveiller pour les sauvegardes en retard. 
   - Cliquez sur <SvgIcon svgFilename="duplicati_logo.svg" height="18"/> pour ouvrir l'interface web du serveur duplicati
   - Cliquez sur <IIcon2 icon="lucide:download" height="18"/> pour collecter les journaux de sauvegarde depuis ce serveur.
- **Nom de la sauvegarde** : Le nom de la sauvegarde à surveiller pour les sauvegardes en retard.
- **Prochaine exécution** : La prochaine heure de sauvegarde planifiée, affichée en vert si elle est prévue dans le futur, ou en rouge si elle est en retard. Survoler la valeur "Prochaine exécution" affiche une info-bulle montrant l'horodatage de la dernière sauvegarde depuis la base de données, formaté avec la date/heure complète et le temps relatif.
- **Surveillance des sauvegardes** : Activer ou désactiver la surveillance des sauvegardes pour cette sauvegarde.
- **Intervalle prévu** : L'intervalle de sauvegarde prévu.
- **Unité** : L'unité de l'intervalle prévu.
- **Jours autorisés** : Les jours autorisés pour la sauvegarde.

Si les icônes sur le côté du nom du serveur sont grisées, le serveur n'est pas configuré dans les [Paramètres → Paramètres du serveur](/user-guide/settings/server-settings).

:::note
Lorsque vous collectez les journaux de sauvegarde depuis un serveur duplicati, **duplistatus** met automatiquement à jour les intervalles et les configurations de surveillance des sauvegardes.
:::

:::tip
Pour de meilleurs résultats, collectez les journaux de sauvegarde après avoir modifié la configuration des intervalles des tâches de sauvegarde sur votre serveur duplicati. Cela garantit que **duplistatus** reste synchronisé avec votre configuration actuelle.
:::

## Configurations globales {/* #global-configurations */}

Ces paramètres s'appliquent à toutes les sauvegardes :

| Paramètre                         | Description                                                                                                                                                                                                                                                                                                                             |
|:--------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Tolérance de sauvegarde**            | La période de grâce (temps supplémentaire autorisé) ajoutée à l'heure de sauvegarde prévue avant de marquer comme en retard. La valeur par défaut est **1 heure**.                                                                                                                                                                                                             |
| **Intervalle de surveillance des sauvegardes** | Fréquence à laquelle le système vérifie les sauvegardes en retard. La valeur par défaut est **10 minutes**. |
| **Fréquence des notifications**      | À quelle fréquence envoyer les notifications pour les sauvegardes en retard : <br/> **Une fois** : Envoyer **une seule** notification quand la sauvegarde est en retard. <br/> **Tous les jours** : Envoyer des notifications **quotidiennes** tant que la sauvegarde est en retard (par défaut). <br/> **Toutes les semaines** : Envoyer des notifications **hebdomadaires** tant que la sauvegarde est en retard. <br/> **Tous les mois** : Envoyer des notifications **mensuelles** tant que la sauvegarde est en retard. <br/> Un canal en échec est journalisé, et la fenêtre de fréquence s'applique toujours lorsqu'un autre canal a été distribué. Les alertes se répètent à chaque vérification de surveillance uniquement lorsque tous les canaux activés sont en échec. |

## Actions disponibles {/* #available-actions */}

| Bouton                                                              | Description                                                                                                                           |
|:--------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------|
| <IconButton label="Enregistrer les paramètres de surveillance des sauvegardes" />              | Enregistre les paramètres, efface les minuteurs pour toutes les sauvegardes désactivées et exécute une vérification des sauvegardes en retard.                                                |
| <IconButton icon="lucide:import" label="Tout collecter (#)"/>          | Collecter les journaux de sauvegarde depuis tous les serveurs configurés ; entre parenthèses, le nombre de serveurs à collecter.                                   |
| <IconButton icon="lucide:download" label="Télécharger CSV"/>           | Télécharge un fichier CSV contenant tous les paramètres de surveillance des sauvegardes et le "Horodatage de la dernière sauvegarde (DB)" depuis la base de données.               |
| <IconButton icon="lucide:refresh-cw" label="Vérifier maintenant"/>            | Exécute immédiatement la vérification des sauvegardes en retard. Ceci est utile après avoir modifié les configurations. Cela déclenche également un recalcul de la "Prochaine exécution". |
| <IconButton icon="lucide:timer-reset" label="Réinitialiser les notifications"/> | Réinitialise la dernière notification de retard envoyée pour toutes les sauvegardes.                                                                            |
