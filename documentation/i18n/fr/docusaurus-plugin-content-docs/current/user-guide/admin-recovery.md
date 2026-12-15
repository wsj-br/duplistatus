# Administration du compte administrateur {/* #admin-account-recovery */}

Récupérez l'accès administrateur à **duplistatus** lorsque vous avez perdu votre mot de passe ou que votre compte est Verrouillé. Ce guide couvre l'utilisation du script de récupération administrateur dans les environnements Docker.

Si le navigateur affiche **Access denied** (HTTP 403) avant le formulaire de connexion, la [Liste blanche IP](settings/ip-allowlist-settings.md) bloque la requête. Utilisez [Locked Out by IP Allowlist](troubleshooting.md#locked-out-by-ip-allowlist) au lieu de ce script.

## Utilisation du script dans Docker {/* #using-the-script-in-docker */}

Le Dockerfile inclut le répertoire `scripts` et un wrapper shell pratique.

```bash
# Execute inside the running container using the wrapper
docker exec -it duplistatus /app/admin-recovery <username> <new-password>
```

**Exemple :**

```bash
docker exec -it duplistatus /app/admin-recovery admin NewPassword123
```

## Dépannage {/* #troubleshooting */}

Si vous rencontrez des problèmes avec le script de récupération :

1. **Vérifier que le conteneur est en cours d'exécution** : Vérifier que le conteneur est en cours d'exécution avec `docker ps`
2. **Vérifier la disponibilité du script** : Vérifier que le script existe dans le conteneur avec `docker exec -it duplistatus ls -la /app/admin-recovery`
3. **Examiner les journaux du conteneur** : Vérifier les Erreurs avec `docker logs duplistatus`
4. **Vérifier le Nom d'utilisateur** : S'assurer que le nom d'utilisateur existe dans la base de données
5. **Vérifier le format du Mot de passe** : S'assurer que le Nouveau mot de passe répond à Tout les critères

Si les problèmes persistent, consultez le guide [Troubleshooting](troubleshooting.md) pour obtenir plus d'Aide.
