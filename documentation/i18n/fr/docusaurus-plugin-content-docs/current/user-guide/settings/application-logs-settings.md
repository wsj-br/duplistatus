# Journaux de l'application {/* #application-logs */}

La Visionneuse de journaux d'application permet aux administrateurs de surveiller tous les journaux de l'application au même endroit, avec des fonctionnalités de filtrage, d'exportation et de mises à jour en temps réel directement depuis l'interface web.

![Visionneuse de journaux d'application](../../assets/screen-settings-application-logs.png)

<br/>

## Actions disponibles {/* #available-actions */}

| Bouton                                                              | Description                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:refresh-cw" label="Actualiser" />            | Recharge manuellement les journaux du fichier sélectionné. Affiche une icône de chargement pendant l'actualisation et réinitialise le suivi de détection des nouvelles lignes. |
| <IconButton icon="lucide:copy" label="Copier dans le presse-papiers" />         | Copier toutes les lignes de journal filtrées dans votre presse-papiers. Respecte le filtre de recherche actuel. Utile pour un partage rapide ou pour coller dans d'autres outils. |
| <IconButton icon="lucide:download" label="Exporter" />               | Télécharger les journaux sous forme de fichier texte. Exporte à partir de la version du fichier actuellement sélectionnée et applique le filtre de recherche actuel (le cas échéant). Format du nom de fichier : `duplistatus-logs-YYYY-MM-DD.txt` (date au format ISO). |
| <IconButton icon="lucide:arrow-down-from-line" />                   | Accéder rapidement au début des journaux affichés. Utile lorsque le Défilement automatique est désactivé ou lors de la navigation dans de longs fichiers journaux. |
| <IconButton icon="lucide:arrow-down-to-line" />                    | Accéder rapidement à la fin des journaux affichés. Utile lorsque le Défilement automatique est désactivé ou lors de la navigation dans de longs fichiers journaux. |

<br/>

## Contrôles et filtres {/* #controls-and-filters */}

| Contrôle | Description |
|:--------|:-----------|
| **Version du fichier** | Sélectionnez le fichier journal à afficher : **Actuel** (fichier actif) ou fichiers archivés (`.1`, `.2`, etc., où les nombres les plus élevés sont les plus anciens). |
| **Lignes à afficher** | Affiche les **100**, **500**, **1000** (Par défaut), **5000** ou **10000** lignes les plus récentes du fichier sélectionné. |
| **Défilement automatique** | Quand Activé (Par défaut pour le fichier actuel), fait défiler automatiquement vers les nouvelles entrées de journal et actualise toutes les 2 secondes. Fonctionne uniquement pour la version du fichier **Actuel**. |
| **Rechercher** | Filtre les lignes de journal par texte (insensible à la casse). Les filtres s'appliquent aux lignes actuellement affichées. |

<br/>

L'en-tête d'affichage des journaux indique le nombre de lignes filtrées, le nombre total de lignes, la Taille du fichier et l'Horodatage de la dernière modification.

<br/>
