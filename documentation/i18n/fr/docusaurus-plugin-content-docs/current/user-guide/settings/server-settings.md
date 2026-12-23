# Serveur {/* #server */}

Utilisez cette page pour donner un alias à chaque serveur, ajouter une note pour le décrire et définir l'adresse web de son interface duplicati.

Les administrateurs peuvent également cliquer sur [**Configurer un nouveau serveur**](#set-up-new-server), à côté de **Gérer les groupes de serveurs**, pour se connecter à un serveur duplicati, appliquer les paramètres de rapport HTTP et, éventuellement, collecter ses journaux de sauvegarde existants.

![Paramètres du serveur](../../assets/screen-settings-server.png)

| Paramètre | Description |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Nom du serveur** | Le nom du serveur configuré dans duplicati. Une icône <IIcon2 icon="lucide:key-round" color="#42A5F5"/> apparaît lorsqu'un mot de passe est défini pour le serveur. Le nom provient du `--machine-name` rapporté dans les journaux de sauvegarde et est mis à jour dès qu'il change dans duplicati ; [collecter les journaux de sauvegarde](../collect-backup-logs.md#how-the-collection-process-works) ne renomme pas un serveur existant. Si deux serveurs rapportent le même nom, le plus récent est enregistré avec un suffixe numéroté (par exemple, `oc-micro (2)`). Pour modifier la façon dont un serveur est affiché, définissez un **Alias**. |
| **Alias** | Un nom convivial et lisible par l'humain pour le serveur. Le survol d'un alias affiche le nom du serveur. Pour éviter toute confusion, les deux sont affichés sous la forme **Alias (Nom du serveur)**. |
| **Note** | Texte libre décrivant le serveur, tel que son objectif ou son emplacement. Lorsqu'elle est définie, elle est affichée à côté du nom du serveur ou de l'alias. |
| **Version** | La version de duplicati issue du dernier journal de sauvegarde, avec la même couleur et la même info-bulle que sur le [tableau de bord](../dashboard.md#duplicati-server-version). Un texte grisé signifie que la version est actuelle ou inconnue ; le jaune signifie qu'elle est obsolète. |
| **Adresse de l'interface web (URL)** | L'URL de l'interface web du serveur duplicati. Les URL `HTTP` et `HTTPS` sont toutes deux prises en charge. |
| **Statut** | Le résultat du dernier test de connexion ou de la dernière collecte de journaux de sauvegarde. |
| **Actions** | Tester la connexion, ouvrir l'interface duplicati, collecter les journaux de sauvegarde ou définir un mot de passe. Voir [Actions disponibles pour chaque serveur](#available-actions-for-each-server). |

<br/>

:::note
Si l'Adresse de l'interface web (URL) n'est pas définie, le bouton <SvgIcon svgFilename="duplicati_logo.svg" /> 
est désactivé sur chaque page et le serveur n'est pas répertorié dans [Configuration de duplicati](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/>.
:::

<br/>

## Configurer un nouveau serveur {/* #set-up-new-server */}

Les administrateurs peuvent connecter **duplistatus** à un serveur duplicati directement depuis cette page. Cliquez sur **Configurer un nouveau serveur** à côté de **Gérer les groupes de serveurs**. Le bouton s'affiche également lorsqu'aucun serveur n'est encore enregistré, et le tableau de bord vide renvoie ici. Vous pouvez utiliser la même boîte de dialogue pour mettre à jour les paramètres de rapport d'un serveur déjà enregistré.

![Configurer un nouveau serveur](../../assets/screen-setup-server-modal.png)

1. Dans **Sélectionner un serveur**, conservez **+ Nouveau serveur** ou choisissez un serveur enregistré pour mettre à jour ses paramètres de rapport.
2. Saisissez le **Nom d'hôte** (nom ou adresse IP) et le **Port** (par défaut `8200`) du duplicati.
3. Saisissez le **Mot de passe** du duplicati. Pour un serveur enregistré qui possède déjà un mot de passe stocké, laissez ce champ vide, sauf si le mot de passe a changé.
4. Vérifiez l'**URL du duplistatus**. Elle est définie par défaut sur l'adresse `/api/upload` de ce serveur **duplistatus**, et duplicati doit pouvoir l'atteindre. Si des [Clés API](api-keys-settings.md) sont requises, ajoutez `?api_key=` suivi d'une clé avec une portée de téléversement.
5. Optionnellement, modifiez le **Nombre max. de lignes de journal** (par défaut `500`). Saisissez `0` pour aucune limite.
6. Gardez **Collecter les journaux de sauvegarde maintenant** activé pour importer l'historique des sauvegardes existant immédiatement.
7. Cliquez sur **Configurer le serveur**.

**duplistatus** se connecte ensuite à duplicati, écrit les options de rapport HTTP qui correspondent à sa version de duplicati et enregistre le serveur. Il définit `--send-http-log-level=Information` et `--allow-paths-in-log-messages=True`, et configure le rapport JSON avec `--send-http-json-urls` ou `--send-http-url`. Si vous préférez appliquer ces options vous-même, consultez [Duplicati Server Configuration](../../installation/duplicati-server-configuration.md).

Sur duplicati 2.4 et versions ultérieures, une nouvelle installation peut ne pas encore avoir de `machine-id`. Dans ce cas, **Configurer un nouveau serveur** enregistre le serveur sous le nom de machine indiqué et remplace cet identifiant temporaire lorsque le premier rapport de sauvegarde arrive. Voir [Collecter les journaux de sauvegarde](../collect-backup-logs.md#troubleshooting-collection-issues).

## Groupes de serveurs {/* #server-groups */}

Dès qu'au moins un groupe contient un serveur, la liste s'affiche dans les mêmes groupes extensibles que la Surveillance des sauvegardes. Jusque-là, il s'agit d'une liste simple. **Gérer les groupes de serveurs**, à côté de **Tout collecter**, ouvre [Server Groups](server-groups-settings.md).

Les nouveaux serveurs commencent en tant que Non groupé, à moins que leur premier rapport ne soit transmis via une [clé de téléversement limitée à un groupe](api-keys-settings.md) ; dans ce cas, ils sont ajoutés directement à ce groupe. Si un serveur est enregistré pour la première fois via **Collecter les journaux de sauvegarde**, assignez-le au groupe avant d'utiliser la clé de téléversement de ce groupe. Vous pouvez également [filtrer le tableau de bord par groupe](../dashboard.md#server-filtering).

## Actions disponibles pour chaque serveur {/* #available-actions-for-each-server */}

| Bouton                                                                                                      | Description                                                                                         |
|:------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Tester"/>                                                               | Tester la connexion au serveur duplicati.                                                        |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Ouvrir l'interface web du serveur duplicati dans un nouvel onglet du navigateur.         |
| <IconButton icon="lucide:download" />                                                                       | Collecter les journaux de sauvegarde depuis le serveur duplicati.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; ou <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Définir ou modifier le Mot de passe utilisé pour collecter les journaux de sauvegarde. L'icône de clé s'affiche lorsqu'un mot de passe est défini. |

<br/>

:::info[IMPORTANT]

Pour des raisons de sécurité, vous pouvez uniquement :
- Définir un Nouveau mot de passe pour le serveur
- Supprimer le mot de passe existant

Le mot de passe est stocké de manière chiffrée dans la base de données et n'est jamais affiché dans l'interface utilisateur.
:::

<br/>

## Actions disponibles pour tous les serveurs {/* #available-actions-for-all-servers */}

| Bouton                                                     | Description                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Enregistrer" />                        | Enregistrer vos modifications aux paramètres du serveur.       |
| <IconButton icon="lucide:fast-forward" label="Tester tout"/>  | Tester la connexion à tous les serveurs duplicati.   |
| <IconButton icon="lucide:import" label="Tout collecter (Nombre)"/> | Collecter les journaux de sauvegarde depuis tous les serveurs duplicati. Le Nombre indique combien de serveurs seront collectés. |
| <IconButton icon="lucide:server-plus" label="Configurer un nouveau serveur"/> | Se connecter à un serveur duplicati, appliquer les paramètres de rapport HTTP et, en option, collecter les journaux de sauvegarde. Disponible uniquement pour les administrateurs. Consultez [Set up new server](#set-up-new-server). |
| <IconButton icon="lucide:folder-tree" label="Gérer les groupes de serveurs"/> | Ouvrir [Server Groups](server-groups-settings.md). Disponible uniquement pour les administrateurs. |

<br/>
