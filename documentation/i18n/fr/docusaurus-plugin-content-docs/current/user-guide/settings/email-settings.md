# E-mail {/* #email */}

**duplistatus** prend en charge l'envoi de notifications par e-mail via SMTP comme alternative ou complément aux notifications NTFY. La configuration des e-mails est désormais gérée via l'interface web avec un stockage chiffré dans la base de données pour une sécurité renforcée.

![Configuration des e-mails](../../assets/screen-settings-email.png)

| Paramètre                 | Description                                                      |
|:------------------------|:-----------------------------------------------------------------|
| **Nom d'hôte du serveur SMTP**    | Le serveur SMTP de votre fournisseur d'e-mail (par ex. `smtp.gmail.com`).      |
| **Port du serveur SMTP**    | Nombre (généralement `25` pour SMTP standard, `587` pour STARTTLS, ou `465` pour SSL/TLS direct). Le champ conserve les chiffres que vous saisissez et reste vide jusqu'à ce qu'une valeur soit Enregistré. |
| **Type de connexion**     | Choisissez entre SMTP standard, STARTTLS ou SSL/TLS direct. Par défaut sur SSL/TLS direct pour les nouvelles configurations. |
| **Authentification SMTP** | Activez ou désactivez l'authentification SMTP. Lorsqu'elle est désactivée, les champs nom d'utilisateur et mot de passe ne sont pas requis. |
| **Nom d'utilisateur SMTP**       | Votre adresse e-mail ou nom d'utilisateur (requis lorsque l'authentification est activée). |
| **Mot de passe SMTP**       | Votre mot de passe e-mail ou mot de passe spécifique à l'application (requis lorsque l'authentification est activée). |
| **Nom de l'expéditeur**         | Nom d'affichage indiqué comme expéditeur dans les notifications par e-mail (facultatif, par défaut sur "duplistatus"). |
| **Adresse de l'expéditeur** | Adresse e-mail affichée comme expéditeur. Requise pour les connexions SMTP standard ou quand l'authentification est désactivée. Par défaut, utilise le nom d'utilisateur SMTP quand l'authentification est activée. Notez que certains fournisseurs d'e-mails peuvent remplacer l'**Adresse de l'expéditeur** par le **Nom d'utilisateur du serveur SMTP**. |
| **E-mail du destinataire**     | L'adresse e-mail qui recevra les notifications. Doit être au format d'adresse e-mail valide. |

Une icône verte <IIcon2 icon="lucide:mail" color="green"/> à côté d'**E-mail** dans la barre latérale signifie que vos paramètres sont valides. Si l'icône est jaune <IIcon2 icon="lucide:mail" color="yellow"/>, vos paramètres ne sont pas valides ou sont non configurés.

L'icône s'affiche en vert lorsque tous les champs requis sont définis : Nom d'hôte du serveur SMTP, Port du serveur SMTP, E-mail du destinataire, et soit (Nom d'utilisateur SMTP + Mot de passe lorsque l'authentification est requise) soit (Adresse de l'expéditeur lorsque l'authentification n'est pas requise).

Lorsque la configuration n'est pas entièrement configurée, une boîte d'alerte jaune s'affiche pour vous informer qu'aucun e-mail ne sera envoyé tant que les paramètres e-mail ne seront pas correctement remplis. Les cases à cocher E-mail dans l'onglet [Notifications de sauvegarde](backup-notifications-settings.md) seront également grisées et afficheront des étiquettes "(désactivé)".

<br/>

## Actions disponibles {/* #available-actions */}

| Bouton                                                           | Description                                              |
|:-----------------------------------------------------------------|:---------------------------------------------------------|
| <IconButton label="Enregistrer les paramètres" />                             | Enregistrer les modifications apportées aux paramètres NTFY.              |
| <IconButton icon="lucide:mail" label="Envoyer un e-mail de test"/>         | Envoie un e-mail de test en utilisant la configuration SMTP. L'e-mail de test affiche le nom d'hôte du serveur SMTP, le port, le type de connexion, le statut de l'authentification, le nom d'utilisateur (le cas échéant), l'e-mail du destinataire, l'adresse de l'expéditeur, le nom de l'expéditeur et l'horodatage du test. |
| <IconButton icon="lucide:trash-2" label="Supprimer les paramètres SMTP"/> | Supprimer / Effacer la configuration SMTP. Désactivé tant que le [Résumé quotidien](daily-summary-settings.md) est activé, car ce mode nécessite l'e-mail. |

<br/>

:::info[IMPORTANT]
  Vous devez utiliser le bouton <IconButton icon="lucide:mail" label="Envoyer un e-mail de test"/> pour vous assurer que votre configuration e-mail fonctionne avant de vous y fier pour les notifications.

 Même si vous voyez une icône verte <IIcon2 icon="lucide:mail" color="green"/> et que tout semble configuré, les e-mails peuvent ne pas être envoyés.
 
 **duplistatus** vérifie uniquement si vos paramètres SMTP sont remplis, pas si les e-mails peuvent réellement être distribués.

 Si la distribution échoue ultérieurement, les administrateurs verront une sirène rouge dans la barre d'outils. Voir [Échecs de distribution](../delivery-failures.md).
:::

<br/>

## Fournisseurs SMTP courants {/* #common-smtp-providers */}

**Gmail :**

- Hôte : `smtp.gmail.com`
- Port : `587` (STARTTLS) ou `465` (SSL/TLS direct)
- Type de connexion : STARTTLS pour le port 587, SSL/TLS direct pour le port 465
- Nom d'utilisateur : Votre adresse Gmail
- Mot de passe : Utilisez un mot de passe d'application (pas votre mot de passe habituel). Générez-en un sur https://myaccount.google.com/apppasswords
- Authentification : Requise

**Outlook/Hotmail :**

- Hôte : `smtp-mail.outlook.com`
- Port : `587`
- Type de connexion : STARTTLS
- Nom d'utilisateur : Votre adresse e-mail Outlook
- Mot de passe : Votre mot de passe de compte
- Authentification : Requise

**Yahoo Mail :**

- Hôte : `smtp.mail.yahoo.com`
- Port : `587`
- Type de connexion : STARTTLS
- Nom d'utilisateur : Votre adresse e-mail Yahoo
- Mot de passe : Utilisez un mot de passe d'application
- Authentification : Requise

### Bonnes pratiques de sécurité {/* #security-best-practices */}

- Envisagez d'utiliser un compte e-mail dédié pour les Notifications
 - Tester votre configuration à l'aide du bouton "Envoyer un e-mail de test"
 - Les Paramètres sont chiffrés et stockés de manière sécurisée dans la base de données
 - **Utilisez des connexions chiffrées** - STARTTLS et SSL/TLS direct sont recommandés pour une utilisation en production
 - Les connexions SMTP standard (port 25) sont disponibles pour les réseaux locaux de confiance, mais ne sont pas recommandées pour une utilisation en production sur des réseaux non sécurisés
