# Clés API {/* #api-keys */}

Les administrateurs peuvent créer des clés API à portée limitée pour les API HTTP externes utilisées par duplicati et Homepage. Les clés sont facultatives par défaut afin que les tâches duplicati existantes continuent de fonctionner.

![Clés API](../../assets/screen-settings-api-keys.png)

## Portées {/* #scopes */}

| Portée | Points de terminaison |
|-------|-----------|
| Téléverser | `POST /api/upload` |
| Lecture | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Une clé de téléversement ne peut pas appeler les API de lecture, et une clé de lecture ne peut pas téléverser de rapports.

Une nouvelle clé de lecture ou de téléversement peut couvrir **Tous les serveurs** ou un groupe de serveurs. Ce choix est définitif lors de la création de la clé. Les clés existantes restent sur **Tous les serveurs**. Une clé de lecture à portée de groupe ne voit que les serveurs de ce groupe : les totaux récapitulatifs comptabilisent ces serveurs, et un serveur en dehors du groupe apparaît comme un serveur manquant. Une clé de téléversement à portée de groupe ne peut rapporter que les serveurs de ce groupe. Le premier rapport pour un nouveau serveur le crée dans le groupe de la clé. La suppression du groupe désactive ses clés. Elles ne sont pas étendues à tous les serveurs.

## Créer une clé {/* #creating-a-key */}

1. Ouvrez **Paramètres → Clés API**.
2. Cliquez sur **Créer une clé API** en bas de la carte Clés API.
3. Saisissez un nom, choisissez une portée et définissez éventuellement une date d'expiration (`YYYY-MM-DD`). Choisissez **Accès serveur**. Le choix par défaut est **Tous les serveurs**, et il ne peut pas être modifié ultérieurement. Ce choix est masqué tant qu'un groupe ne contient pas de serveur.
4. Générez la clé et copiez le secret immédiatement. Il n'est affiché qu'une seule fois dans la boîte de dialogue.
5. La liste affiche ensuite une empreinte telle que `Qk7v…3xTa` (les quatre premiers et derniers caractères), la date d'expiration et le statut. La même empreinte apparaît dans le Journal d'audit.

### Désactiver ou supprimer {/* #disable-or-delete */}

Utilisez la case à cocher dans la colonne **Actions** pour désactiver une clé sans la supprimer. Les clés désactivées ne peuvent pas s'authentifier. Cochez à nouveau la case pour réactiver la clé. Les clés expirées ne peuvent pas être activées ; créez plutôt une nouvelle clé. La suppression supprime la clé de manière permanente.

### Expiration {/* #expiry */}

Une date d'expiration facultative est le dernier jour civil où la clé reste valide. Elle expire à **23:59:59 ce jour-là dans le fuseau horaire local du navigateur**, et non à minuit au début de la journée.

Choisir `2026-12-01` génère `2026-12-01T23:59:59` localement, puis stocke cet instant en UTC. Pour un navigateur en UTC+1, il s'agit de `2026-12-01T22:59:59.000Z`. La clé reste valide jusqu'au 1er décembre inclus et est considérée comme expirée à partir de 23:59:59 heure locale (`expires_at <= now`). Le tableau des Clés API affiche la date d'expiration (ou **Jamais** si aucune n'a été définie). Après cet instant, le badge de statut passe à **Expiré** (gris) ; les clés expirées ne peuvent pas s'authentifier même si elles sont restées activées.

## Utiliser une clé {/* #using-a-key */}

duplicati ne peut pas définir d'en-têtes personnalisés. Placez la clé dans l'URL du rapport :

```bash
--send-http-json-urls=https://your-host/api/upload?api_key=YOUR_KEY
```

Les widgets Homepage peuvent utiliser le même paramètre de requête :

```yaml
url: http://your-host/api/summary?api_key=YOUR_READ_KEY
```

Les clients capables d'envoyer des en-têtes peuvent utiliser `X-Api-Key` ou `Authorization: Bearer` à la place. Les clés dans la chaîne de requête apparaissent dans les journaux d'accès du proxy inverse.

## Exiger des clés {/* #require-keys */}

Le commutateur **Exiger des clés API pour les API externes** est désactivé par défaut. Tant qu'il est désactivé, les requêtes sans clé sont autorisées et peuvent lire tous les serveurs. Si un client envoie tout de même une clé, une clé valide avec une portée correspondante est acceptée et enregistrée. Une clé de lecture ou de téléversement valide limitée à un groupe reste limitée à ce groupe même lorsque les clés sont facultatives. Une clé invalide, désactivée, expirée ou avec une mauvaise portée est ignorée et la requête reste autorisée. Lorsque vous activez le commutateur, les quatre API de données externes renvoient `401` sans clé valide (et rejettent les clés incorrectes). Activez-le si les lectures anonymes ne doivent pas voir tous les serveurs. Activez d'abord au moins une clé de téléversement et une clé de lecture, sinon les téléversements duplicati et les widgets Homepage cesseront de fonctionner. Les modifications sont enregistrées automatiquement.

## Protection de l'API externe {/* #external-api-protection */}

La même page peut exiger des clés API pour les API publiques de téléversement et de lecture, et configure une taille maximale du corps (5 Mo par défaut) ainsi que des limites de débit par IP pour `/api/upload`. Les limites de taille et de débit s’appliquent même lorsque les clés sont facultatives et constituent la principale défense contre les inondations. Les champs d’interrupteurs et de limites s’enregistrent automatiquement ; il n’y a pas de bouton Enregistrer séparé.

Voir aussi [IP Allowlist](ip-allowlist-settings.md). La {{Liste blanche IP}} et les {{Clés API}} sont des fonctionnalités indépendantes ; vous pouvez utiliser l'une ou l'autre, ou les deux ensemble. L'activation des deux renforce la sécurité en restreignant l'accès en fonction de l'{{Adresse IP}} et en exigeant une {{Clés API}}.
