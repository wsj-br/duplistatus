# NTFY {/* #ntfy */}

[NTFY](https://github.com/binwiederhier/ntfy) est un service de notification simple qui peut envoyer des notifications push sur votre téléphone ou votre ordinateur. Cette section vous permet de configurer la connexion et l'authentification de votre serveur de notifications.

![Paramètres NTFY](../../assets/screen-settings-ntfy.png)

| Paramètre             | Description                                                                                                                                   |
|:----------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| **URL NTFY**          | L'URL de votre serveur NTFY (par défaut sur le `https://ntfy.sh/` public).                                                                      |
| **Sujet NTFY** | Un identifiant unique pour vos notifications. Le système générera automatiquement un sujet aléatoire s'il est laissé vide, ou vous pouvez spécifier le vôtre. Le lien « view this topic » ouvre ce sujet sur l'URL NTFY ci-dessus. |
| **NTFY Access Token** | Un jeton d'accès optionnel pour les serveurs NTFY authentifiés. Laissez ce champ vide si votre serveur ne nécessite pas d'authentification.               |

<br/>

Une icône verte <IIcon2 icon="lucide:message-square" color="green"/> à côté de **NTFY** dans la barre latérale signifie que vos paramètres sont valides. Si l'icône est jaune <IIcon2 icon="lucide:message-square" color="yellow"/>, vos paramètres ne sont pas valides.
Quand la configuration n'est pas valide, les cases à cocher NTFY dans l'onglet [**Notifications de sauvegarde**](backup-notifications-settings.md) seront également grisées.

## Actions disponibles {/* #available-actions */}

| Bouton                                                                | Description                                                                                                  |
|:----------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------|
| <IconButton label="Enregistrer les paramètres" />                                  | Enregistrer les modifications apportées aux paramètres NTFY.                                                                  |
| <IconButton icon="lucide:send-horizontal" label="Envoyer un message de test"/> | Envoyer un message de test à votre serveur NTFY pour vérifier votre configuration.                                         |
| <IconButton icon="lucide:qr-code" label="Configurez votre appareil"/>          | Afficher un code QR qui vous permet de configurer rapidement votre appareil mobile ou votre ordinateur pour les notifications NTFY. |

En cas d'échec de distribution ultérieur de ntfy, les administrateurs voient une sirène rouge dans la barre d'outils. Voir [Échecs de distribution](../delivery-failures.md).

## Configuration de l'appareil {/* #device-configuration */}

Vous devez installer l'application NTFY sur votre appareil avant de le configurer ([voir ici](https://ntfy.sh/)). Cliquer sur le bouton <IconButton icon="lucide:qr-code" label="Configurez votre appareil"/>, ou faire un clic droit sur l'icône <SvgButton svgFilename="ntfy.svg" /> dans la barre d'outils de l'application, affichera un code QR. Scanner ce code QR configurera automatiquement votre appareil avec le sujet NTFY correct pour les notifications.

<br/>

<br/>

:::caution
Si vous utilisez le serveur public **ntfy.sh** sans jeton d'accès, toute personne connaissant le nom de votre sujet peut voir vos
notifications. 
 
Pour assurer un certain degré de confidentialité, un sujet aléatoire de 12 caractères est généré, offrant plus de
3 sextillions (3 000 000 000 000 000 000 000) de combinaisons possibles, ce qui le rend difficile à deviner.

Pour une sécurité renforcée, envisagez d'utiliser [l'authentification par jeton d'accès](https://docs.ntfy.sh/config/#access-tokens) et [les listes de contrôle d'accès](https://docs.ntfy.sh/config/#access-control-list-acl) pour protéger vos sujets, ou [d'auto-héberger NTFY](https://docs.ntfy.sh/install/#docker) pour un contrôle total.

⚠️ **Vous êtes responsable de la sécurisation de vos sujets NTFY. Veuillez utiliser ce service à votre propre discrétion.**
:::

<br/>
<br/>

:::note
 Tout les noms de produits, logos et marques déposées sont la propriété de leurs propriétaires respectifs. Les icônes et les noms sont utilisés uniquement à des fins d'identification et n'impliquent aucune approbation.
:::
