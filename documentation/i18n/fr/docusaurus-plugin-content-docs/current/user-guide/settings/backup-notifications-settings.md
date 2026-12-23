# Notifications de sauvegarde {/* #backup-notifications */}

Utilisez ces paramètres pour envoyer des notifications lorsqu'un [nouveau journal de sauvegarde est reçu](../../installation/duplicati-server-configuration.md).

![Alertes de sauvegarde](../../assets/screen-settings-notifications.png)

Le tableau des Notifications de sauvegarde est organisé par serveur. Le format d'affichage dépend du nombre de sauvegardes d'un serveur :
- **Sauvegardes multiples** : Affiche une ligne d'en-tête de serveur avec les lignes de sauvegarde individuelles en dessous. Cliquez sur l'en-tête du serveur pour développer ou réduire la liste des sauvegardes.
- **Sauvegarde unique** : Affiche une **ligne fusionnée** avec une bordure gauche bleue, indiquant :
  - **Nom du serveur : Nom de la sauvegarde** si aucun Alias du serveur n'est configuré, ou
  - **Alias du serveur (Nom du serveur) : Nom de la sauvegarde** s'il est configuré.

Cette Page dispose d'une fonctionnalité d'enregistrement automatique. Toutes les modifications que vous effectuez seront enregistrées automatiquement.

Lorsque le **Résumé quotidien** est activé, les e-mails envoyés au destinataire E-mail par défaut sont supprimés. Les Destinations supplémentaires sur cette page continuent de recevoir les événements correspondants. Les paramètres de cette page sont conservés et redeviennent actifs lorsque le Résumé quotidien est désactivé. Voir [Résumé quotidien](daily-summary-settings.md).

<br/>

## Filtre {/* #filter */}

**Afficher le groupe** apparaît lorsqu'au moins un groupe contient un serveur. Il limite le tableau à **Tous les groupes**, un groupe contenant un Serveur visible, ou **Non groupé** lorsque certains serveurs visibles n'ont pas de groupe. Les groupes vides sont omis. Sa modification change uniquement les lignes visibles. Les modifications que vous n'avez pas encore enregistrées restent en place, et l'enregistrement ne supprime pas les paramètres des lignes masquées.

Utilisez le champ **Filtrer par nom de serveur** pour trouver des sauvegardes par nom de serveur ou par alias.

Les administrateurs peuvent ouvrir **Gérer les groupes de destinataires** pour modifier les adresses enregistrées dans [Groupes de serveurs](server-groups-settings.md#group-actions). Ces adresses sont ajoutées aux e-mails de sauvegarde et d'alerte pour retard éligibles, sans ajouter de copie supplémentaire pour les adresses recevant déjà l'alerte. Les destinataires de cette page restent inchangés.

<br/>

## Configurer les paramètres de notification par sauvegarde {/* #configure-per-backup-notification-settings */}

| Paramètre                       | Description                                               | Valeur par défaut |
| :---------------------------- | :-------------------------------------------------------- | :------------ |
| **Événements de notification**       | Configurer quand envoyer des notifications pour les nouveaux journaux de sauvegarde. | **Avertissements**    |
| **NTFY**                      | Activer ou désactiver les Notifications NTFY pour cette sauvegarde.     | **Activé**     |
| **E-mail**                     | Activer ou désactiver les Notifications par e-mail pour cette sauvegarde.    | **Activé**    |

**Options des Événements de notification :**

- **tout** : Envoyer des notifications pour tous les événements de sauvegarde.
- **avertissements** : Envoyer des notifications pour les avertissements et les erreurs uniquement (par défaut).
- **erreurs** : Envoyer des notifications pour les erreurs uniquement.
- **désactivé** : Désactiver les notifications pour les nouveaux journaux de sauvegarde pour cette sauvegarde.

<br/>

## Destinations supplémentaires {/* #additional-destinations */}

Les Destinations supplémentaires permettent d'envoyer des notifications à des Adresses e-mail ou des sujets NTFY spécifiques au-delà des paramètres globaux. Le Système utilise un modèle d'héritage hiérarchique où les sauvegardes peuvent hériter des paramètres par défaut de leur serveur, ou les remplacer par des valeurs spécifiques à la sauvegarde.

La configuration des Destinations supplémentaires est indiquée par des icônes contextuelles à côté des noms de serveur et de sauvegarde :

- **Icône de serveur** <IconButton icon="lucide:settings-2" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> : apparaît à côté des noms de serveur lorsque des Destinations supplémentaires par défaut sont configurées au niveau du serveur.

- **Icône de sauvegarde** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> (bleue) : apparaît à côté des noms de sauvegarde lorsque des destinations supplémentaires Personnalisé sont configurées (remplaçant les valeurs par défaut du serveur).

- **Icône de sauvegarde** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#64748b', background: 'transparent'}} /> (grise) : apparaît à côté des noms de sauvegarde lorsque la sauvegarde hérite des destinations supplémentaires à partir des valeurs par défaut du serveur.

Si aucune icône n'est affichée, le serveur ou la sauvegarde n'a pas de destinations supplémentaires configurées.

![Destinations supplémentaires au niveau du serveur](../../assets/screen-settings-notifications-server.png)

### Paramètres par défaut au niveau du serveur {/* #server-level-defaults */}

Vous pouvez configurer des destinations supplémentaires par défaut au niveau du serveur, dont toutes les sauvegardes sur ce serveur hériteront automatiquement.

1. Accédez à [Paramètres → Notifications de sauvegarde](backup-notifications-settings.md).
2. Le tableau est regroupé par serveur, avec des lignes d'en-tête de serveur distinctes affichant le Nom du serveur, l'Alias et le Nombre de sauvegardes.
   - **Note** : Pour les serveurs ne contenant qu'une seule sauvegarde, une ligne fusionnée est affichée au lieu d'un en-tête de serveur distinct. Les valeurs par défaut au niveau du serveur ne peuvent pas être configurées directement à partir des lignes fusionnées. Si vous devez configurer les valeurs par défaut du serveur pour un serveur à sauvegarde unique, vous pouvez le faire en ajoutant temporairement une autre sauvegarde à ce serveur, ou les Destinations supplémentaires de la sauvegarde hériteront automatiquement de toute valeur par défaut existante du serveur.
3. Cliquez n'importe où sur une ligne de serveur pour développer la section **Destinations supplémentaires par défaut pour ce serveur**.
4. Configurez les paramètres par défaut suivants :
   - **Événement de notification** : choisissez les événements qui déclenchent des notifications vers les destinations supplémentaires (**Tout**, **Avertissements**, **Erreurs** ou **Désactivé**).
   - **E-mails supplémentaires** : saisissez une ou plusieurs adresses e-mail (séparées par des virgules) qui recevront des notifications pour toutes les sauvegardes sur ce serveur. Cliquez sur le bouton d'icône <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> pour envoyer un e-mail de test aux adresses présentes dans le champ.
   - **Sujet NTFY supplémentaire** : saisissez un nom de Sujet NTFY personnalisé où les notifications seront Publié pour toutes les sauvegardes sur ce serveur. Cliquez sur le bouton d'icône <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> pour envoyer une notification de test vers le sujet, ou cliquez sur le bouton d'icône <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> pour afficher un code QR pour le sujet afin de Configurez votre appareil pour recevoir des notifications.

**Gestion des paramètres par défaut du serveur :**

- **Synchroniser avec tout** : efface toutes les substitutions de sauvegarde, faisant en sorte que toutes les sauvegardes héritent des paramètres par défaut du serveur.
- **Tout effacer** : efface toutes les destinations supplémentaires à la fois des paramètres par défaut du serveur et de toutes les sauvegardes tout en conservant la structure d'héritage.

### Configuration par sauvegarde {/* #per-backup-configuration */}

Les sauvegardes individuelles héritent automatiquement des paramètres par défaut du serveur, mais vous pouvez les remplacer pour des Tâches de sauvegarde spécifiques.

1. Cliquez n'importe où sur une ligne de sauvegarde pour développer sa section **Destinations supplémentaires**.
2. Configurez les paramètres suivants :
   - **Événement de notification** : choisissez les événements qui déclenchent des notifications vers les destinations supplémentaires (**Tout**, **Avertissements**, **Erreurs** ou **Désactivé**).
   - **E-mails supplémentaires** : saisissez une ou plusieurs adresses e-mail (séparées par des virgules) qui recevront des notifications en plus du destinataire global. Cliquez sur le bouton d'icône <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> pour envoyer un e-mail de test aux adresses présentes dans le champ.
   - **Sujet NTFY supplémentaire** : saisissez un nom de Sujet NTFY personnalisé où les notifications seront Publié en plus du sujet par défaut. Cliquez sur le bouton d'icône <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> pour envoyer une notification de test vers le sujet, ou cliquez sur le bouton d'icône <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} /> pour afficher un code QR pour le sujet afin de Configurez votre appareil pour recevoir des notifications.

**Indicateurs d'héritage :**

- **Icône de lien** <IconButton icon="lucide:link" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> en bleu : indique que la valeur est héritée des valeurs par défaut du serveur. Cliquer sur le champ créera une substitution pour l'édition.
- **Icône de lien rompu** <IconButton icon="lucide:link-2-off" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> en bleu : indique que la valeur a été substituée. Cliquez sur l'icône pour revenir à l'héritage.

**Comportement des Destinations supplémentaires :**

- Les notifications sont envoyées à la fois aux paramètres globaux et aux destinations supplémentaires lorsqu'elles sont configurées.
- Le paramètre Événement de notification pour les destinations supplémentaires est indépendant du paramètre principal Événement de notification.
- Si les destinations supplémentaires sont réglées sur **Désactivé**, aucune notification ne sera envoyée à ces destinations, mais les notifications principales continueront de fonctionner selon les paramètres principaux.
- Les alertes **en retard** comptent comme un **Avertissement** pour le filtre Événement de notification supplémentaire : elles sont envoyées lorsque l'événement est **Tout** ou **Avertissements**, et non lorsqu'il est **Erreurs** ou **Désactivé**. Le même filtre s'applique aux sujets NTFY supplémentaires.
- Lorsqu'une sauvegarde utilise l'Héritage des paramètres par défaut du serveur, toute modification apportée aux paramètres par défaut du serveur s'appliquera automatiquement à cette sauvegarde (sauf si elle a été remplacée).
- Lorsque le [Résumé quotidien](daily-summary-settings.md) est Activé, les destinations e-mail supplémentaires continuent de recevoir les événements correspondants ; seul le destinataire E-mail par défaut est supprimé.

<br/>

## Modification en masse {/* #bulk-edit */}

Vous pouvez modifier les paramètres de destination supplémentaires pour plusieurs sauvegardes à la fois en utilisant la fonctionnalité de modification en masse. Cela est particulièrement utile lorsque vous devez appliquer les mêmes destinations supplémentaires à de nombreuses Tâches de sauvegarde.

![Boîte de dialogue Modification en masse](../../assets/screen-settings-notifications-bulk.png)

1. Accédez à [Paramètres → Notifications de sauvegarde](backup-notifications-settings.md).
2. Utilisez les cases à cocher dans la première colonne pour sélectionner les sauvegardes ou les Serveurs que vous souhaitez modifier.
   - Utilisez la case à cocher dans la ligne d'en-tête pour sélectionner ou désélectionner tout ce qui est visible.
   - Vous pouvez utiliser le filtre pour restreindre la liste avant de faire votre sélection.
3. Une fois les sauvegardes sélectionnées, une barre d'Action en masse apparaîtra indiquant le Nombre de sauvegardes sélectionnées.
4. Cliquez sur **Modification en masse** pour ouvrir la boîte de dialogue de modification.
5. Configurez les paramètres de destination supplémentaires :
   - **Événement de notification** : Définissez l'événement de notification pour toutes les sauvegardes sélectionnées.
   - **E-mails supplémentaires** : Saisissez les Adresses e-mail (séparées par des virgules) à appliquer à toutes les sauvegardes sélectionnées.
   - **Sujet NTFY supplémentaire** : Saisissez un nom de Sujet NTFY à appliquer à toutes les sauvegardes sélectionnées.
   - Des boutons Tester sont disponibles dans la boîte de dialogue de modification en masse pour vérifier les adresses e-mail et les sujets NTFY avant de les appliquer à plusieurs sauvegardes.
6. Cliquez sur **Enregistrer** pour appliquer les paramètres à toutes les sauvegardes sélectionnées.

**Effacer tout :**

Pour supprimer tous les paramètres de destination supplémentaires des sauvegardes sélectionnées :

1. Sélectionnez les sauvegardes que vous souhaitez Effacer.
2. Cliquez sur **Effacer tout** dans la barre d'action en masse.
3. Confirmez l'Action dans la boîte de dialogue.

Cela supprimera toutes les adresses e-mail supplémentaires, les sujets NTFY et l'événement de notification pour les sauvegardes sélectionnées. Après l'effacement, les sauvegardes reviendront à l'Héritage des paramètres par défaut du serveur (si certains sont configurés).

<br/>
