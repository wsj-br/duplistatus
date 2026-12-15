# Métriques de sauvegarde {/* #backup-metrics */}

Un graphique des métriques de sauvegarde au fil du temps est affiché à la fois sur le tableau de bord (vue tableau) et sur la page des détails du serveur.

- **Tableau de bord**, le graphique affiche le nombre total de sauvegardes enregistrées dans la base de données **duplistatus**. Si vous utilisez la disposition en cartes, vous pouvez sélectionner un serveur pour voir ses métriques consolidées (lorsque le panneau latéral affiche les métriques).
- Page **Détails du serveur**, le graphique affiche les métriques pour le serveur sélectionné (pour toutes ses sauvegardes) ou pour une seule sauvegarde spécifique.

![Métriques de sauvegarde](../assets/screen-metrics.png)

## Contrôles du graphique intégrés {/* #inline-chart-controls */}

Des commandes d'accès rapide sont disponibles directement dans les en-têtes des panneaux de graphique pour une configuration facile sans naviguer vers les Paramètres d'affichage :

### Sélecteur de plage temporelle {/* #time-range-selector */}

Des boutons en forme de pilule apparaissent dans l'en-tête du graphique pour une sélection rapide de la plage temporelle : **1W | 2W | 1M | 3M**

- **1W** : 7 derniers jours (fenêtre glissante)
- **2W** : 14 derniers jours (fenêtre glissante)
- **1M** : 30 derniers jours (fenêtre glissante, par défaut)
- **3M** : 90 derniers jours (fenêtre glissante)

Les modifications apportées ici sont synchronisées avec vos Paramètres d'affichage, afin que votre préférence soit mémorisée lors du rafraîchissement de la page.

### Basculement du style de graphique {/* #chart-style-toggle */}

Un bouton de basculement dans l'en-tête du graphique vous permet de passer de :

- **Lignes lissées** : Affichage des points de données connectés par des courbes lissées
- **Graphique à barres** : Affichage des données sous forme de barres distinctes pour chaque période temporelle

Les deux modes utilisent l'agrégation par compartiments temporels pour un affichage optimal. Les périodes vides en mode barres n'affichent aucune barre. Votre préférence persiste après le rafraîchissement de la page et est synchronisée avec les Paramètres d'affichage.

## Consolidation des données du graphique {/* #chart-data-consolidation */}

Lorsque plusieurs sauvegardes ont lieu le même jour, **duplistatus** consolide les données avant de les afficher sur les graphiques :

- **SUM** : Utilisé pour les métriques cumulatives (Durée, Nombre de fichiers, Taille du fichier, Taille téléchargée)
- **LAST** : Utilisé pour la Taille du stockage (la valeur la plus récente de la journée)
- **MAX** : Utilisé pour les Versions disponibles (le nombre le plus élevé de la journée)

Cette consolidation a lieu avant l'application du compartimentage temporel, garantissant ainsi des métriques agrégées précises. Par exemple, deux sauvegardes le 12/05/26 produiront un seul point de données consolidé sur le graphique.

## Définitions des métriques {/* #metric-definitions */}

- **Taille téléchargée** : Quantité totale de données téléchargées/transmises pendant les sauvegardes depuis le serveur Duplicati vers la destination (stockage local, FTP, fournisseur cloud, ...) par jour.
- **Durée** : La durée totale de toutes les sauvegardes reçues par jour au format HH:MM.
- **Nombre de fichiers** : La somme du compteur de fichiers reçue pour toutes les sauvegardes par jour.
- **Taille du fichier** : La somme de la taille des fichiers rapportée par le serveur Duplicati pour toutes les sauvegardes reçues par jour.
- **Taille du stockage** : La somme de la Taille de stockage utilisée sur la destination de sauvegarde rapportée par le serveur duplicati par jour.
- **Versions disponibles** : La somme de Toutes les sauvegardes pour Tout par jour.

:::note
Vous pouvez utiliser le contrôle [Paramètres d'affichage](settings/display-settings.md) pour Configurer la plage horaire du graphique.
:::
