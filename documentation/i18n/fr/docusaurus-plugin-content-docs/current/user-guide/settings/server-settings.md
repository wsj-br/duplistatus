# Serveur {/* #server */}

Vous pouvez configurer ici un nom alternatif (Alias) pour vos serveurs, une note pour décrire sa fonction et les adresses web de vos serveurs duplicati.

![Paramètres du serveur](../../assets/screen-settings-server.png)

| Paramètre                       | Description                                                                                                                                                                                  |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Nom du serveur**                 | Nom du serveur configuré dans le serveur duplicati. Un <IIcon2 icon="lucide:key-round" color="#42A5F5"/> apparaîtra si un mot de passe est défini pour le serveur. Le nom suit le `--machine-name` rapporté dans les journaux de sauvegarde et est mis à jour lorsqu'il change dans duplicati ; [Collecter les journaux de sauvegarde](../collect-backup-logs.md#how-the-collection-process-works) ne renomme pas un serveur existant. Lorsque deux serveurs rapportent le même nom, le dernier est stocké avec un suffixe numéroté (par exemple `oc-micro (2)`). Utilisez l'**Alias** pour modifier la façon dont le serveur est affiché. |
| **Alias**                       | Un surnom ou un nom lisible par l'humain pour votre serveur. Lorsque vous survolez un alias, son nom s'affiche ; dans certains cas, pour plus de clarté, il affichera l'alias et le nom entre parenthèses. |
| **Note**                        | Texte libre pour décrire la fonctionnalité du serveur, le lieu d'installation ou toute autre information. Lorsqu'elle est configurée, elle sera affichée à côté du nom ou de l'alias du serveur.                 |
| **Version**                     | La version de duplicati issue du dernier journal de sauvegarde, avec la même couleur et la même info-bulle que le [tableau de bord](../dashboard.md#duplicati-server-version). Le texte grisé est actuel ou Indisponible ; le jaune d'Avertissement signifie obsolète. |
| **Adresse de l'interface web (URL)** | Configurez l'URL pour accéder à l'interface utilisateur du serveur duplicati. Les URL `HTTP` et `HTTPS` sont toutes deux prises en charge.                                                                                           |
| **Statut**                      | Affiche les résultats du test ou de la collecte des journaux de sauvegarde                                                                                                                                              |
| **Actions**                     | Vous pouvez tester, ouvrir l'interface duplicati, collecter les journaux et définir un Mot de passe, voir ci-dessous pour plus de Détails.                                                                                         |

<br/>
:::note
Si l'Adresse de l'interface web (URL) est non configuré, le bouton <SvgIcon svgFilename="duplicati_logo.svg" /> 
sera Désactivé sur toutes les pages et le serveur ne sera pas affiché dans la liste <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/> de [Configuration de duplicati](../duplicati-configuration.md).
:::

<br/>

## Groupes de serveurs {/* #server-groups */}

Lorsqu'au moins Un groupe contient un serveur, la liste utilise les mêmes groupes repliables que la Surveillance des sauvegardes. **Gérer les groupes de serveurs** se trouve à côté de **Enregistrer les modifications** et ouvre [Groupes de serveurs](server-groups-settings.md). Tant qu'un groupe ne contient pas de serveur, la Page reste une liste simple.

Les serveurs nouvellement découverts commencent en tant que Non groupé. Le tableau de bord peut filtrer par ces groupes. Voir [Filtrage des serveurs](../dashboard.md#server-filtering).

## Actions disponibles pour chaque serveur {/* #available-actions-for-each-server */}

| Bouton                                                                                                      | Description                                                             |
|:------------------------------------------------------------------------------------------------------------|:------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Tester"/>                                                               | Tester la connexion au serveur duplicati.                            |
| <SvgButton svgFilename="duplicati_logo.svg" />                                                              | Ouvrir l'interface web du serveur duplicati dans un nouvel onglet du navigateur.         |
| <IconButton icon="lucide:download" />                                                                       | Collecter les journaux de sauvegarde depuis le serveur duplicati.                          |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; ou <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Modifier ou définir un Mot de passe pour que le serveur duplicati puisse collecter les sauvegardes. |

<br/>

:::info[IMPORTANT]

Pour protéger votre sécurité, vous pouvez uniquement effectuer les actions suivantes :
- Définir un Mot de passe pour le serveur
- Supprimer entièrement le Mot de passe
 
Le Mot de passe est stocké de manière chiffrée dans la base de données et n'est jamais affiché dans l'interface utilisateur.
:::

<br/>

## Actions disponibles pour tous les serveurs {/* #available-actions-for-all-servers */}

| Bouton                                                     | Description                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Enregistrer les modifications" />                        | Enregistrer les modifications apportées aux Paramètres du serveur.   |
| <IconButton icon="lucide:fast-forward" label="Tester tout"/>  | Tester la connexion à tous les serveurs duplicati.   |
| <IconButton icon="lucide:import" label="Tout collecter (#)"/> | Collecter les journaux de sauvegarde depuis tous les serveurs duplicati. |

<br/>
