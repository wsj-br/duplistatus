# Bienvenue sur duplistatus {/* #welcome-to-duplistatus */}

**duplistatus** - Surveillez plusieurs serveurs [Duplicati](https://github.com/duplicati/duplicati) depuis un tableau de bord unique

## Fonctionnalités {/* #features */}

- **Configuration rapide** : Déploiement simple via conteneur, avec des images disponibles sur Docker Hub et GitHub.
- **Tableau de bord unifié** : Visualisez l'état des sauvegardes, l'historique, la version de Duplicati et les détails de tous les serveurs en un seul endroit.
- **Groupes de serveurs** : Placez chaque serveur dans un groupe nommé ou laissez-le non groupé. Filtrez le tableau de bord, limitez un compte utilisateur à un groupe, envoyez le Résumé quotidien de ce groupe et définissez la portée d'une nouvelle clé API sur le groupe.
- **Surveillance des sauvegardes** : Vérification et alertes automatisées pour les sauvegardes planifiées en retard.
- **Visualisation des données et journaux** : Graphiques interactifs et collecte automatique des journaux depuis les serveurs Duplicati.
- **Notifications et alertes** : Support intégré de NTFY et de l'e-mail SMTP pour les alertes de sauvegarde, y compris les notifications de sauvegarde en retard.
- **Gestion des utilisateurs** : Connexion avec des rôles Administration et Utilisateur, politiques de mots de passe configurables, verrouillage de compte et administration des utilisateurs.
- **Configuration de la sécurité** : Protection supplémentaire optionnelle, clés API pour les téléversements Duplicati et les widgets Homepage (avec limites de taille de téléversement et de débit), listes d'autorisation IP indépendantes pour l'Interface d'administration et les API externes, protection anti-spoofing et guide pour le reverse-proxy HTTPS.
- **Journalisation d'audit** : Piste d'audit complète de tous les changements du système et des Actions utilisateur avec filtrage avancé, capacités d'exportation et périodes de rétention configurables.
- **Visionneuse de journaux d'application** : Interface réservée à l'Administration pour visualiser, rechercher et exporter les Journaux de l'application directement depuis l'interface web avec des capacités de surveillance en temps réel.
- **Support multilingue** : Interface et documentation disponibles en anglais, français, allemand, espagnol, portugais brésilien, hindi et chinois simplifié.

## Installation {/* #installation */}

L'application peut être déployée via Docker, Portainer Stacks ou Podman. 
Consultez les détails dans le [Guide d'installation](installation/installation.md).

- Si vous effectuez une mise à jour depuis une version antérieure, votre base de données sera automatiquement
  [migrée](migration/version_upgrade.md) vers le nouveau schéma pendant le processus de mise à jour.

- Lors de l'utilisation de Podman (soit comme conteneur autonome, soit au sein d'un pod), et si vous avez besoin de paramètres DNS personnalisés 
(comme pour Tailscale MagicDNS, les réseaux d'entreprise ou d'autres configurations DNS personnalisées), vous pouvez spécifier manuellement 
les serveurs DNS et les domaines de recherche. Consultez le guide d'installation pour plus de détails.

## Configuration des serveurs Duplicati (requis) {/* #duplicati-servers-configuration-required */}

Une fois votre serveur **duplistatus** opérationnel, vous devez configurer vos serveurs **Duplicati** pour 
envoyer les journaux de sauvegarde à **duplistatus**, comme décrit dans la section [Configuration de duplicati](installation/duplicati-server-configuration.md) 
du Guide d'installation. Sans cette configuration, le tableau de bord ne recevra pas les données de sauvegarde de vos serveurs Duplicati.

## Guide de l'utilisateur {/* #user-guide */}

Consultez le [Guide de l'utilisateur](user-guide/overview.md) pour des instructions détaillées sur la configuration et l'utilisation de **duplistatus**, y compris l'installation initiale, la configuration des fonctionnalités et le dépannage.

## Captures d'écran {/* #screenshots */}

### Tableau de bord {/* #dashboard */}

![tableau de bord](assets/screen-main-dashboard-card-mode.png)

### Historique des sauvegardes {/* #backup-history */}

![détails-serveur](assets/screen-server-backup-list.png)

### Détails de la sauvegarde {/* #backup-details */}

![détail-sauvegarde](assets/screen-backup-detail.png)

### Sauvegardes en retard {/* #overdue-backups */}

![sauvegardes en retard](assets/screen-overdue-backup-hover-card.png)

### Notifications de retard sur votre téléphone {/* #overdue-notifications-on-your-phone */}

![message de retard ntfy](/img/screen-overdue-notification.png)

## Référence API {/* #api-reference */}

Consultez la [Documentation des points de terminaison API](api-reference/overview.md) pour obtenir des Détails sur les points de terminaison disponibles, les formats de requête/réponse et des exemples.

## Développement {/* #development */}

Pour obtenir des instructions sur le téléchargement, la modification ou l'exécution du code, consultez la [Configuration de développement](development/setup.md).

Ce projet a été principalement construit avec l'aide de l'IA. Pour savoir comment, consultez [Comment je construis cette application en utilisant des outils d'IA](development/how-i-build-with-ai).

## Crédits {/* #credits */}

- Tout d'abord, merci à Kenneth Skovhede pour avoir créé duplicati, cet incroyable outil de Sauvegarde. Merci également à tous les contributeurs.

💙 Si vous trouvez [duplicati](https://www.duplicati.com) utile, pensez à soutenir le développeur. Plus de Détails sont disponibles sur leur site web ou leur Page GitHub.

- Idée/implémentation des Clés API et des listes d'autorisation IP par `henmohr` dans le ticket [#79](https://github.com/wsj-br/duplistatus/issues/79)
- Icône SVG duplicati depuis https://dashboardicons.com/icons/duplicati
- Icône SVG NTFY depuis https://dashboardicons.com/icons/ntfy
- Icône SVG GitHub depuis https://github.com/logos

:::note
 Tout les noms de produits, logos et marques déposées sont la propriété de leurs propriétaires respectifs. Les icônes et les noms sont utilisés uniquement à des fins d'identification et n'impliquent aucune approbation.
:::

## Licence {/* #license */}

Le projet est sous licence [Apache License 2.0](LICENSE.md).

**Copyright © 2026 Waldemar Scudeller Jr.**

<small>

> **Note sur les traductions de l'interface utilisateur et de la documentation :** Tout les langages de l'interface et de la documentation, à l'exception de l'anglais (Royaume-Uni), ont été traduits avec l'IA en utilisant [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/) ; la formulation peut être imprécise ou contenir des Erreurs.

</small>
