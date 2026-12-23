# Service Cron {/* #cron-service */}

L'application inclut un service cron séparé pour gérer les tâches planifiées :

## Démarrer le service cron en mode développement {/* #start-cron-service-in-development-mode */}

`pnpm dev` démarre déjà le service cron en même temps que Next.js. Pour exécuter cron seul (par exemple dans un second terminal) :

```bash
pnpm cron:dev
```

## Démarrer le service cron en mode production {/* #start-cron-service-in-production-mode */}

```bash
pnpm cron:start
```

## Démarrer le service cron localement (pour les tests) {/* #start-cron-service-locally-for-testing */}

```bash
pnpm cron:start-local
```

Le service cron s'exécute sur un Port distinct (8667 en développement, 9667 en production) et gère les tâches planifiées telles que les Notifications de sauvegarde en retard. Le Port peut être configuré à l'aide de la variable d'environnement `CRON_PORT`.

Le service cron inclut :
- **Point de terminaison de vérification de l'état** : `/health` - Renvoie l'état du service et les tâches actives
- **Déclenchement manuel des tâches** : `POST /trigger/:taskName` - Exécutez manuellement les tâches planifiées. La tâche `daily-summary-dispatch` est rejetée sur cette route ; utilisez plutôt Paramètres → Résumé quotidien **Envoyer le résumé maintenant**
- **Gestion des tâches** : `POST /start/:taskName` et `POST /stop/:taskName` - Contrôlez les tâches individuelles
- **Rechargement de la configuration** : `POST /reload-config` - Recharger la configuration depuis la base de données
- **Redémarrage automatique** : Le service redémarre automatiquement en cas de plantage (géré par `docker-entrypoint.sh` dans les déploiements Docker)
- **Mode surveillance** : Le mode développement inclut la surveillance des fichiers pour des redémarrages automatiques lors des modifications de code
- **Surveillance des sauvegardes en retard** : Vérification et notification automatisées des sauvegardes en retard (s'exécute toutes les 10 minutes par défaut)
- **Envoi du Résumé quotidien** : Envoie un instantané de l'état Actuel une fois par jour à l'Heure UTC définie pour le Résumé quotidien (`minute hour * * *`). La valeur Par défaut pour les nouvelles installations est 01:00 UTC. Modifier l'heure d'envoi recharge ce planning. La même exécution envoie chaque Résumé de groupe Activé, y compris quand le résumé complet est Désactivé. Le résumé complet est envoyé quand le Résumé quotidien est Activé et ne nécessite pas de Vérifier l'horloge.
- **Nettoyage du Journal d'audit** : Nettoyage automatisé des anciennes entrées du Journal d'audit (s'exécute quotidiennement à 2 h UTC)
- **Compactage de la base de données** : Hebdomadaire, le Dimanche à 04:00 UTC. Supprime les lignes de Sauvegarde dont le serveur n'existe plus, les lignes de serveur sans Sauvegarde restante, les clés `backup_settings` et `overdue_notifications` résiduelles, les lignes de préférence `user.<userId>` résiduelles, élague les anciennes lignes de livraison du Résumé quotidien et exécute `VACUUM` de SQLite
- **Actualiser la Version de duplicati** : Met à jour les versions du Canal duplicati les plus récentes en cache depuis les versions GitHub. La valeur Par défaut est quotidienne à 3 h UTC ; les administrateurs peuvent modifier l'intervalle et l'heure de début dans [Paramètres → Versions de duplicati](../user-guide/settings/duplicati-versions.md).
- **Planification flexible** : Expressions cron configurables pour différentes tâches
- **Intégration de base de données** : Partage la même base de données SQLite avec l'application principale
- **API RESTful** : API complète pour la gestion et la surveillance du service
- **Liaison locale** : Écoute sur `127.0.0.1` par défaut (`CRON_BIND_HOST`). Les liaisons non-loopback nécessitent `CRON_SERVICE_SECRET`
