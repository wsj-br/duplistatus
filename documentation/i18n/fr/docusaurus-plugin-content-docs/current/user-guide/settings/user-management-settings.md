# Utilisateurs {/* #users */}

Gérez les comptes utilisateur, les autorisations et le contrôle d'accès pour **duplistatus**. Cette section permet aux administrateurs de créer, modifier et supprimer des comptes utilisateur.

![Gestion des utilisateurs](../../assets/screen-settings-users.png)

>[!TIP] 
>Le compte `admin` par défaut peut être supprimé. Pour ce faire, créez d'abord un nouvel utilisateur administrateur, connectez-vous avec ce compte, 
> puis supprimez le compte `admin`.
>
> Le mot de passe par défaut pour le compte `admin` est `Duplistatus09`. Vous devrez le changer lors de la première connexion.

## Accéder à la Gestion des utilisateurs {/* #accessing-user-management */}

Vous pouvez accéder à la section Gestion des utilisateurs de deux manières :

1. **Depuis le menu Utilisateur** : Cliquez sur <IconButton icon="lucide:user" label="nom d'utilisateur" /> dans la [barre d'outils de l'application](../overview.md#application-toolbar) et sélectionnez "Admin Users".

2. **Depuis les Paramètres** : Cliquez sur <IconButton icon="lucide:settings"/> et **Utilisateurs** dans la barre latérale des paramètres

## Créer un nouvel utilisateur {/* #creating-a-new-user */}

1. Cliquez sur le bouton <IconButton icon="lucide:plus" label="Ajouter"/>
2. Saisissez les détails de l'utilisateur :
   - **Nom d'utilisateur** : Doit comporter entre 3 et 50 caractères, être unique et insensible à la casse
   - **Administration** : Cochez pour accorder des privilèges d'administrateur
   - **Exiger un changement de mot de passe** : Cochez pour forcer le changement de mot de passe à la première connexion
   - **Mot de passe** : 
     - Option 1 : Cochez "Auto-generate password" pour créer un mot de passe temporaire sécurisé
     - Option 2 : Décochez et saisissez un mot de passe personnalisé
3. Cliquez sur <IconButton icon="lucide:user-plus" label="Créer un utilisateur" />.

## Modifier un utilisateur {/* #editing-a-user */}

1. Cliquez sur l'icône de modification <IconButton icon="lucide:edit" /> à côté de l'utilisateur
2. Modifiez l'un des éléments suivants :
   - **Nom d'utilisateur** : Changez le nom d'utilisateur (doit être unique)
   - **Administration** : Activez ou désactivez les privilèges d'administrateur. L'activation donne accès à tous les serveurs et efface une liste de serveurs personnalisée. La désactivation réinitialise l'accès à tous les serveurs
   - **Exiger un changement de mot de passe** : Activez ou désactivez l'exigence de changement de mot de passe
3. Cliquez sur <IconButton icon="lucide:check" label="Enregistrer les modifications" />.

## Réinitialiser le mot de passe d'un utilisateur {/* #resetting-a-user-password */}

1. Cliquez sur l'icône de clé <IconButton icon="lucide:key-round" /> à côté de l'utilisateur
2. Un mot de passe suggéré est déjà rempli et visible. Sa modification masque le mot de passe ; utilisez l'icône d'affichage pour le voir à nouveau, puis copiez-le
3. **Exiger un changement de mot de passe à la prochaine connexion** est coché par défaut. Décochez cette option si l'utilisateur doit conserver ce mot de passe
4. Cliquez sur **Réinitialiser le mot de passe**. Le mot de passe ne sera plus affiché

## Supprimer un utilisateur {/* #deleting-a-user */}

1. Cliquez sur l'icône de suppression <IconButton icon="lucide:trash-2" /> à côté de l'utilisateur
2. Confirmez la suppression dans la boîte de dialogue. **La suppression d'un utilisateur est permanente et irréversible.**

## Visibilité des serveurs {/* #server-visibility */}

Les administrateurs voient toujours tous les serveurs et ne peuvent pas être limités. Pour chaque autre compte, l'**Accès serveur** est l'un des trois choix suivants :

- **Tous les serveurs** inclut chaque serveur actuel et futur.
- **Serveurs sélectionnés** développe une liste à cocher. La case à cocher de l'en-tête sélectionne ou désélectionne les lignes visibles. Enregistrer affiche chaque serveur sélectionné sous forme d'alias (nom), avec une icône de modification pour changer la liste. Un nouveau serveur reste masqué jusqu'à ce qu'il soit coché. Ne rien cocher signifie que l'utilisateur ne voit aucun serveur.
- **Un groupe** limite le compte aux serveurs actuellement dans ce [groupe](server-settings.md#server-groups). La ligne affiche le nom du groupe, le nombre de serveurs qu'il contient actuellement, ainsi que l'alias et le nom de chaque serveur. Le choix est masqué tant qu'un groupe ne contient pas de serveur. Les serveurs ajoutés au groupe ultérieurement deviennent visibles lors de la prochaine requête, et les serveurs supprimés disparaissent. L'attribution du groupe n'envoie pas d'e-mail. Si le groupe est supprimé, le compte conserve une autorisation restreinte et ne voit aucun serveur jusqu'à ce que vous choisissiez à nouveau l'accès.

Le tableau de bord, les détails du serveur, l'historique des sauvegardes, les graphiques et les listes de paramètres n'incluent alors que ces serveurs. Un lien direct ou une requête API pour un autre serveur sera traité comme introuvable. Les clés API externes ne sont pas limitées par cette autorisation.

## Verrouillage de compte {/* #account-lockout */}

Les comptes sont automatiquement verrouillés après plusieurs tentatives de Connexion en Échec :
- **Seuil de verrouillage** : 5 tentatives en Échec
- **Durée de verrouillage** : 15 minutes
- Les comptes Verrouillé ne peuvent pas effectuer de Connexion tant que la période de verrouillage n'Expire pas

## Récupération de l'accès Administration {/* #recovering-admin-access */}

Si vous avez perdu votre Mot de passe d'Administration ou si votre compte a été verrouillé, vous pouvez récupérer l'accès à l'aide du script de récupération administrateur. Consultez le guide [Admin Account Recovery](../admin-recovery.md) pour des instructions détaillées sur la récupération de l'accès administrateur dans les environnements Docker.

Si le navigateur affiche **Access denied** (HTTP 403) avant le formulaire de Connexion, utilisez plutôt [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist) pour récupérer l'accès.
