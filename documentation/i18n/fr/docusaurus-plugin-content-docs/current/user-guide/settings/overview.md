# Aperçu {/* #overview */}

La page Paramètres offre une interface unifiée pour configurer tous les aspects de **duplistatus**. Vous pouvez y accéder en cliquant sur le bouton <IconButton icon="lucide:settings" /> **Paramètres** dans la [barre d'outils de l'application](../overview.md#application-toolbar). Notez que les utilisateurs réguliers verront un menu simplifié avec moins d'options que les administrateurs.

## Vue Administration {/* #administrator-view */}

Les administrateurs voient tous les paramètres disponibles.

<table>
  <tr>
    <td>
      ![Settings Sidebar - Admin View](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notifications</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Notifications de sauvegarde</a> : Configurer les paramètres de notification par sauvegarde</li>
            <li><a href="backup-monitoring-settings.md">Surveillance des sauvegardes</a> : Configurer la détection et les alertes de sauvegarde en retard</li>
            <li><a href="daily-summary-settings.md">Résumé quotidien</a> : Instantané quotidien optionnel remplaçant les e-mails envoyés au destinataire par défaut (les destinations supplémentaires continuent)</li>
            <li><a href="notification-templates.md">Modèles</a> : Personnaliser les modèles de message de notification</li>
          </ul>
        </li><br/>
        <li>
          <strong>Intégrations</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a> : Configurer le service de notification push NTFY</li>
            <li><a href="email-settings.md">E-mail</a> : Configurer les notifications par e-mail SMTP</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">Système</strong>
          <ul>
            <li><a href="server-settings.md">Serveurs</a> : Gérer les configurations des serveurs duplicati</li>
            <li><a href="server-groups-settings.md">Groupes de serveurs</a> : Déplacer les serveurs entre les groupes et définir les destinataires des e-mails de sauvegarde du groupe (administration uniquement)</li>
            <li><a href="display-settings.md">Paramètres d'affichage</a> : Configurer le thème, la plage horaire du graphique, le style de graphique, la locale de formatage, l'intervalle d'actualisation automatique, l'ordre de tri des cartes, l'ordre des cartes par groupe, le nom du groupe du tableau de bord et le début de semaine</li>
            <li><a href="duplicati-versions.md">Versions de duplicati</a> : Voir les versions de publication de duplicati en cache et configurer le calendrier de vérification des versions</li>
            <li><a href="database-maintenance.md">Maintenance de la base de données</a> : Effectuer le nettoyage de la base de données (administration uniquement)</li>
            <li><a href="api-keys-settings.md">Clés API</a> : Gérer les clés à portée limitée et la protection de l'API externe (administration uniquement)</li>
            <li><a href="ip-allowlist-settings.md">Liste blanche IP</a> : Restreindre l'interface d'administration et les API externes (administration uniquement)</li>
            <li><a href="user-management-settings.md">Utilisateurs</a> : Gérer les comptes utilisateurs (administration uniquement)</li>
            <li><a href="audit-logs-viewer.md">Journal d'audit</a> : Voir les journaux d'audit du système</li>
            <li><a href="audit-logs-retention.md">Rétention des journaux d'audit</a> : Configurer la rétention des journaux d'audit (administration uniquement)</li>
            <li><a href="application-logs-settings.md">Journaux de l'application</a> : Voir et exporter les journaux de l'application (administration uniquement)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Vue non-administrateur {/* #non-administrator-view */}

Les utilisateurs réguliers voient un ensemble limité de paramètres. Les noms des serveurs et les données de sauvegarde sur ces pages suivent les droits accordés aux serveurs depuis [Utilisateurs](user-management-settings.md#server-visibility).

<table>
  <tr>
    <td>
      ![Barre latérale des paramètres - Vue non-Administration](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Notifications</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Notifications de sauvegarde</a> : Afficher les paramètres de notification par sauvegarde (lecture seule)</li>
            <li><a href="backup-monitoring-settings.md">Surveillance des sauvegardes</a> : Afficher les paramètres de sauvegarde en retard (lecture seule)</li>
            <li><a href="daily-summary-settings.md">Résumé quotidien</a> : Afficher les paramètres de résumé quotidien (lecture seule)</li>
            <li><a href="notification-templates.md">Modèles</a> : Afficher les modèles de notification (lecture seule)</li>
          </ul>
        </li><br/>
        <li>
          <strong>Intégrations</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a> : Afficher les paramètres NTFY (lecture seule)</li>
            <li><a href="email-settings.md">E-mail</a> : Afficher les paramètres e-mail (lecture seule)</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">Système</strong>
          <ul>
            <li><a href="server-settings.md">Serveurs</a> : Afficher les configurations de serveur (lecture seule)</li>
            <li><a href="display-settings.md">Affichage</a> : Configurer le Thème, la Plage horaire du graphique, le Style de graphique, la Locale de formatage, l'Intervalle d'actualisation automatique, l'ordre de tri des cartes et le début de semaine</li>
            <li><a href="duplicati-versions.md">Versions de duplicati</a> : Afficher les versions de publication de duplicati en cache (les modifications de planification sont réservées à l'administration)</li>
            <li><a href="audit-logs-viewer.md">Journal d'audit</a> : Afficher les journaux d'audit système (lecture seule)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Icônes d'état {/* #status-icons */}

La barre latérale affiche des icônes d'état à côté des paramètres d'intégration **NTFY** et **E-mail** :
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **Icône verte** : Vos paramètres sont valides et configurés correctement
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **Icône jaune** : Vos paramètres ne sont pas valides ou sont non configuré

Lorsque la configuration est invalide, les cases à cocher correspondantes dans l'onglet [Notifications de sauvegarde](backup-notifications-settings.md) seront grisées et Désactivé. Pour plus de Détails, consultez les pages [Paramètres NTFY](ntfy-settings.md) et [Paramètres e-mail](email-settings.md).

<br/>

:::important
Une icône verte ne signifie pas nécessairement que les notifications fonctionnent correctement. Utilisez toujours les fonctionnalités de Tester disponibles pour confirmer que vos notifications fonctionnent avant de vous y fier. 
:::

<br/>
