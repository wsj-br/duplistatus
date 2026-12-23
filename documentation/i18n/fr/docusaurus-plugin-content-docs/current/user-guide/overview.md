# Aperçu {/* #overview */}

Bienvenue dans le guide utilisateur de duplistatus. Ce document complet fournit des instructions détaillées pour utiliser duplistatus afin de surveiller et de gérer vos opérations de sauvegarde duplicati sur plusieurs serveurs.

## Qu'est-ce que duplistatus ? {/* #what-is-duplistatus */}

duplistatus est un tableau de bord de surveillance puissant conçu spécifiquement pour les systèmes de sauvegarde duplicati. Il fournit :

- Une surveillance centralisée de plusieurs serveurs duplicati depuis une interface unique
- Un suivi en temps réel de l'état de toutes les opérations de sauvegarde
- Une détection automatisée des sauvegardes en retard avec des alertes configurables
- Des métriques complètes et une visualisation des performances de sauvegarde
- Un système de notification flexible via NTFY et E-mail
- [Groupes de serveurs](settings/server-groups-settings.md) pour le tableau de bord, l'accès utilisateur, l'e-mail de groupe et un Résumé quotidien séparé
- Des fonctionnalités de [configuration de sécurité](../installation/security-configuration.md) optionnelles
- Un support multilingue (anglais, français, allemand, espagnol, portugais brésilien, hindi et chinois simplifié).

## Installation {/* #installation */}

Pour les prérequis et les instructions d'installation détaillées, veuillez consulter le [Guide d'installation](../installation/installation.md).

## Accéder au tableau de bord {/* #accessing-the-dashboard */}

Après une installation réussie, accédez à l'interface web de duplistatus en suivant ces étapes :

1. Ouvrez votre navigateur web préféré
2. Accédez à `http://your-server-ip:9666`
   - Remplacez `your-server-ip` par l'Adresse IP ou le Nom d'hôte réel de votre serveur duplistatus
   - Le Port par défaut est `9666`
3. Une page de connexion s'affichera.

Utilisez ces identifiants pour la première utilisation (ou après une mise à niveau depuis des versions antérieures à 0.9.x) :
    - Nom d'utilisateur : `admin`
    - Mot de passe : `Duplistatus09`

Sélectionnez la Langue de l'interface utilisateur dans le coin supérieur droit <IconButton icon="lucide:languages" label="Langue" />, ou dans <IconButton icon="lucide:user" label="Nom d'utilisateur" /> après la connexion (voir ci-dessous).

Une connexion réussie démarre une session qui expire après 90 jours. Le redémarrage d'une instance de production ou la restauration de sa base de données efface les sessions, vous devrez donc effectuer une nouvelle Connexion. **Se souvenir de moi** enregistre uniquement le Nom d'utilisateur dans le navigateur.

4. Après la connexion, le tableau de bord principal s'affichera automatiquement (sans données lors de la première utilisation)

## Aperçu de l'interface utilisateur {/* #user-interface-overview */}

duplistatus fournit un tableau de bord intuitif pour surveiller les opérations de sauvegarde duplicati sur l'ensemble de votre infrastructure.

![Aperçu du tableau de bord](../assets/screen-main-dashboard-card-mode.png)

L'interface utilisateur est organisée en plusieurs sections clés pour offrir une expérience de surveillance claire et complète :

1. [Barre d'outils de l'application](#application-toolbar) : Accès rapide aux fonctions et configurations essentielles
2. [Résumé du tableau de bord](dashboard.md#dashboard-summary) : Statistiques générales pour tous les serveurs surveillés
3. Aperçu des serveurs : [Mise en page par cartes](dashboard.md#cards-layout) ou [mise en page par tableau](dashboard.md#table-layout) affichant le dernier état de toutes les sauvegardes, y compris la [Version du serveur duplicati](dashboard.md#duplicati-server-version) issue du dernier journal de sauvegarde reçu
4. [Détails du retard](dashboard.md#overdue-details) : Avertissements visuels pour les Sauvegardes en retard avec des informations détaillées au survol
5. [Versions de sauvegarde disponibles](dashboard.md#available-backup-versions) : Cliquez sur l'icône bleue pour voir les versions de sauvegarde disponibles à la destination
6. [Métriques de sauvegarde](backup-metrics.md) : Graphiques interactifs affichant les performances de sauvegarde dans le temps
7. [Détails du serveur](server-details.md) : Liste complète des sauvegardes enregistrées pour des serveurs spécifiques, incluant des statistiques détaillées
8. [Détails de la sauvegarde](server-details.md#backup-details) : Informations approfondies pour chaque sauvegarde, incluant les journaux d'exécution, les Avertissements et les Erreurs

## Barre d'outils de l'application {/* #application-toolbar */}

La barre d'outils de l'application offre un accès pratique aux fonctions et paramètres clés, organisés pour un flux de travail efficace.

![Barre d'outils de l'application](../assets/duplistatus_toolbar.svg)

<table>
  <thead>
    <tr>
      <th style={{whiteSpace: 'nowrap'}}>Bouton</th>
      <th>Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Tous les serveurs visibles" /></td>
      <td>Filtrer les serveurs par groupe de serveurs. Voir [Groupes de serveurs](settings/server-groups-settings.md). <br/> _Non visible si aucun groupe de serveurs n'est configuré ou si tous les groupes sont vides._</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:search" /> &nbsp; Filtrer</td>
      <td>Rechercher et filtrer les serveurs par ID, URL ou nom de tâche de sauvegarde.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:rotate-ccw" /> &nbsp; Actualiser l'écran</td>
      <td>Exécuter une actualisation manuelle immédiate de toutes les données à l'écran</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Actualisation automatique" /></td>
      <td>Activer ou désactiver la fonctionnalité d'actualisation automatique. À configurer dans [Paramètres d'affichage](settings/display-settings.md) <br/> _Clic droit_ pour ouvrir la page Paramètres d'affichage</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="ntfy.svg" /> &nbsp; Ouvrir NTFY</td>
      <td>Ouvrir le serveur NTFY configuré pour votre sujet de notification. <br/> _Clic droit_ pour afficher un code QR afin de Configurez votre appareil pour recevoir des notifications de duplistatus.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> &nbsp; [Configuration de duplicati](duplicati-configuration.md)</td>
      <td>Ouvrir l'interface Web du serveur duplicati sélectionné <br/> _Clic droit_ pour ouvrir l'interface utilisateur héritée de duplicati (`/ngax`) dans un nouvel onglet</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:download" href="collect-backup-logs" /> &nbsp; [Collecter les journaux](collect-backup-logs.md)</td>
      <td>Se connecter aux serveurs duplicati et récupérer les journaux de sauvegarde <br/> _Clic droit_ pour collecter les journaux de tous les serveurs configurés</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:siren" tone="alert" href="delivery-failures" /> &nbsp; [Échecs de distribution](delivery-failures.md)</td>
      <td>Affiché aux administrateurs lorsque la distribution par E-mail ou NTFY échoue. Si aucun échec n'est enregistré, le bouton est masqué. Voir [Échecs de distribution](delivery-failures.md).</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:settings" href="settings/backup-notifications-settings" /> &nbsp; [Paramètres](settings/backup-notifications-settings.md)</td>
      <td>Configurer les notifications, la surveillance, le serveur SMTP et les modèles de notification</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:user" label="nom d'utilisateur" /></td>
      <td>Afficher l'utilisateur connecté, le type d'utilisateur (**Administration**, **Utilisateur**), cliquer pour le menu utilisateur (inclut la sélection de la Langue). Voir plus dans [Gestion des utilisateurs](settings/user-management-settings.md)</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:book-open-text" href="overview" /> &nbsp; Guide de l'utilisateur</td>
      <td>Ouvrir le [Guide de l'utilisateur](overview.md) à la section pertinente pour la page que vous consultez actuellement. L'info-bulle affiche "Aide pour [Nom de la page]" pour indiquer quelle documentation sera ouverte.</td>
    </tr>
  </tbody>
</table>

### Menu Utilisateur {/* #user-menu */}

Cliquer sur le bouton Utilisateur ouvre un menu déroulant contenant des options spécifiques à l'utilisateur. Les options du menu diffèrent selon que vous êtes connecté en tant qu'administrateur ou en tant qu'utilisateur standard. Les deux rôles peuvent modifier la langue de l'interface via le sous-menu **Langue**. La langue sélectionnée est Enregistré sur le compte connecté (et non en tant que paramètre au niveau du Système), de sorte que différents comptes peuvent conserver des langues différentes et que le choix suit l'utilisateur sur un autre navigateur. Langues prises en charge : anglais, français, allemand, espagnol, portugais brésilien, hindi et chinois simplifié.

<table>
  <tr>
    <th>Administration</th>
    <th>Utilisateur régulier</th>
  </tr>
  <tr>
    <td style={{verticalAlign: 'top'}}>![Menu Utilisateur - Administration](../assets/screen-user-menu-admin.png)</td>
    <td style={{verticalAlign: 'top'}}>![Menu Utilisateur - Utilisateur](../assets/screen-user-menu-user.png)</td>
  </tr>
</table>

## Configuration essentielle {/* #essential-configuration */}

1. Configurez vos [serveurs duplicati](../installation/duplicati-server-configuration.md) pour envoyer les messages de journaux de sauvegarde à duplistatus (requis). Les administrateurs peuvent le faire depuis [Paramètres → Serveurs](settings/server-settings.md) avec [**Configurer un nouveau serveur**](settings/server-settings.md#set-up-new-server).
2. Collecter les journaux de sauvegarde initiaux – **Configurer un nouveau serveur** peut les collecter immédiatement. Vous pouvez également utiliser [Collecter les journaux de sauvegarde](collect-backup-logs.md) pour remplir la base de données avec les données de sauvegarde historiques de tous vos serveurs duplicati. Cela met également à jour automatiquement les intervalles de Surveillance des sauvegardes en fonction de la configuration de chaque serveur.
3. Configurer les paramètres du serveur – configurez des alias et des notes de serveur dans [Paramètres → Serveur](settings/server-settings.md) pour rendre votre tableau de bord plus informatif.
4. Configurer les paramètres NTFY – configurez les Notifications via NTFY dans [Paramètres → NTFY](settings/ntfy-settings.md).
5. Configurer les paramètres e-mail – configurez les notifications par e-mail dans [Paramètres → E-mail](settings/email-settings.md).
6. Configurer les notifications de sauvegarde – configurez les notifications par sauvegarde ou par serveur dans [Paramètres → Notifications de sauvegarde](settings/backup-notifications-settings.md).
7. Restreindre l'accès en option – créez des [Clés API](settings/api-keys-settings.md) et/ou des [listes d'autorisation IP](settings/ip-allowlist-settings.md) si vous souhaitez protéger `/api/upload` et l'interface d'administration. Les deux sont Désactivé par défaut.

<br/>

:::info[IMPORTANT]
N'oubliez pas de configurer les serveurs duplicati pour envoyer les journaux de sauvegarde à duplistatus, comme indiqué dans la section [Configuration de duplicati](../installation/duplicati-server-configuration.md).
:::

<br/>

:::note
 Tout les noms de produits, logos et marques déposées sont la propriété de leurs propriétaires respectifs. Les icônes et les noms sont utilisés uniquement à des fins d'identification et n'impliquent aucune approbation.
:::

<small>

> **Note sur les traductions de l'interface utilisateur et de la documentation :** Tout les langages de l'interface et de la documentation, à l'exception de l'anglais (Royaume-Uni), ont été traduits avec l'IA en utilisant [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/) ; la formulation peut être imprécise ou contenir des Erreurs.

</small>
