# Configuration de duplicati {/* #duplicati-configuration */}

Le bouton <SvgButton svgFilename="duplicati_logo.svg" /> sur la [barre d'outils de l'application](overview.md#application-toolbar) ouvre l'interface web du serveur duplicati dans un nouvel onglet.

Vous pouvez sélectionner un serveur dans la liste déroulante. Si vous avez déjà sélectionné un serveur (en cliquant sur sa carte) ou si vous consultez ses Détails, le bouton ouvrira directement la Configuration de duplicati de ce serveur spécifique.

![Configuration de duplicati](../assets/screen-duplicati-configuration.png)

- La liste des serveurs affichera le **Nom du serveur** ou l'**Alias du serveur (Nom du serveur)**.
- Les Adresses des serveurs sont configurées dans [Paramètres → Serveur](settings/server-settings.md).
- L'application enregistre automatiquement l'URL d'un serveur lorsque vous utilisez la fonctionnalité <IconButton icon="lucide:download" height="16" href="collect-backup-logs" /> [Collecter les journaux de sauvegarde](collect-backup-logs.md).
- Les serveurs n'apparaîtront pas dans la liste des serveurs si leur adresse n'a pas été configurée.

## Accéder à l'ancienne interface utilisateur de duplicati {/* #accessing-the-old-duplicati-ui */}

Si vous rencontrez des problèmes de connexion avec la nouvelle interface web de duplicati (`/ngclient/`), vous pouvez faire un clic droit sur le bouton <SvgButton svgFilename="duplicati_logo.svg" /> ou sur n'importe quel élément de serveur dans la fenêtre contextuelle de sélection de serveur pour ouvrir l'ancienne interface utilisateur de duplicati (`/ngax/`) dans un nouvel onglet.

<br/><br/>

:::note
 Tout les noms de produits, logos et marques déposées sont la propriété de leurs propriétaires respectifs. Les icônes et les noms sont utilisés uniquement à des fins d'identification et n'impliquent aucune approbation.
:::
