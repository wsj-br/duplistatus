# Journal d'audit {/* #audit-logs */}

Le Journal d'audit enregistre des événements tels que les connexions, les modifications de Groupe de serveurs, les mises à jour de configuration et les envois de Résumé quotidien. Utilisez-le pour examiner les changements et résoudre les problèmes liés aux opérations du Système. Il n'enregistre pas chaque interaction avec l'interface.

![Journal d'audit](../../assets/screen-settings-audit.png)

## Visionneuse de journal d'audit {/* #audit-log-viewer */}

La visionneuse de journal d'audit affiche une liste chronologique de tous les événements enregistrés avec les informations suivantes :

- **Horodatage** : Quand l'événement s'est produit
- **Utilisateur** : Le Nom d'utilisateur ayant effectué l'Action (ou "Système" pour les actions automatisées)
- **Action** : L'Action spécifique qui a été effectuée
- **Catégorie** : La Catégorie de l'Action (Authentification, Gestion des utilisateurs, Configuration, Opérations de Sauvegarde, Gestion du Serveur, Opérations Système)
- **Statut** : Si l'Action a réussi ou a échoué
- **Cible** : L'objet qui a été affecté (le cas échéant)
- **Détails** : Informations supplémentaires sur l'Action

### Affichage des Détails du journal {/* #viewing-log-details */}

Cliquez sur l'icône en forme d'œil <IconButton icon="lucide:eye" /> à côté de n'importe quelle entrée du journal pour afficher des informations détaillées, notamment :
- Horodatage complet
- Informations sur l'Utilisateur
- Détails complets de l'Action (par exemple : champs modifiés, Statistiques, etc.)
- Adresse IP et Agent utilisateur
- Messages d'Erreur (si l'Action a échoué)

### Exportation des journaux d'audit {/* #exporting-audit-logs */}

Vous pouvez exporter les journaux d'audit filtrés dans deux formats :

| Bouton | Description |
|:------|:-----------|
| <IconButton icon="lucide:download" label="CSV"/> | Exporter les journaux sous forme de fichier CSV pour une analyse dans un tableur |
| <IconButton icon="lucide:download" label="JSON"/> | Exporter les journaux sous forme de fichier JSON pour une analyse programmatique |

:::note
Les exportations incluent uniquement les journaux actuellement visibles en fonction de vos filtres actifs. Pour exporter Tout les journaux, commencez par Tout effacer les filtres.
:::
