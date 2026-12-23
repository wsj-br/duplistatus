# Résumé quotidien {/* #daily-summary */}

Le Résumé quotidien est un mode de notification optionnel qui envoie **un** instantané localisé de chaque tâche de sauvegarde connue à une heure locale précise. Lorsqu'il est activé, les e-mails de sauvegarde et de retard envoyés au destinataire e-mail par défaut (Paramètres → E-mail → E-mail du destinataire) sont suspendus. Les destinations e-mail supplémentaires configurées dans [Notifications de sauvegarde](backup-notifications-settings.md) continuent de recevoir les événements correspondants. Les notifications NTFY par tâche continuent. Ces paramètres restent enregistrés et redeviennent actifs dès que le Résumé quotidien est désactivé.

L'instantané correspond au statut **actuel** au moment de l'envoi (le dernier résultat pour chaque tâche). Il ne s'agit pas d'un historique des exécutions de la veille.

![Paramètres du Résumé quotidien](../../assets/screen-settings-daily-summary.png)

## Exigences {/* #requirements */}

- Le SMTP doit être configuré. L'e-mail est envoyé une fois, au **Remplacer le destinataire SMTP** si un est enregistré, sinon au destinataire SMTP des [Paramètres e-mail](/user-guide/settings/email-settings). Le remplacement peut être une liste séparée par des virgules. Chaque adresse reçoit le même résumé complet, et la liste remplace le destinataire par défaut.
- Vérifier votre configuration SMTP et assurez-vous qu'elle fonctionne avant de vous fier au Résumé quotidien.
- La livraison planifiée nécessite le service cron. Le répartiteur se déclenche une fois par jour à l'heure d'envoi UTC enregistrée.

## Ce qui est inclus {/* #what-is-included */}

Les tâches connues sont la **dernière sauvegarde observée** pour chaque serveur et Nom de la sauvegarde — le même ensemble que le tableau de bord et Paramètres → Surveillance des sauvegardes.

Les catégories de statut (Succès, Avertissement, Erreur, Fatal, Inconnu) sont mutuellement exclusives et correspondent au nombre total de tâches. **En retard** est compté séparément : une tâche réussie en retard reste un Succès et est également en retard.

## Planification {/* #schedule */}

Choisissez une `HH:mm` précise dans le **fuseau horaire de votre navigateur**. duplistatus stocke la planification en UTC et affiche les deux valeurs sur la Page (selon le même modèle que les **Versions de duplicati**). Les modifications sur cette page sont automatiquement Enregistrées. L'Heure d'envoi Par défaut pour les nouvelles installations est **01:00 UTC**.

- L'activation ou la modification de la planification commence à la **prochaine occurrence future**, jamais par un envoi surprise immédiat.
- L'heure d'horloge planifiée envoie toujours le message lorsque la tâche cron se déclenche. **Envoyer le résumé maintenant**, une nouvelle tentative ou un envoi plus tôt le même jour ne l'ignore pas.

## URL du tableau de bord public {/* #public-dashboard-url */}

L'option **URL du tableau de bord public** sur cette Page alimente l'espace réservé `{duplistatus_link}` dans les e-mails du Résumé quotidien. Utilisez une URL `http://` ou `https://` sans barre oblique finale. Laissez vide pour omettre le lien.

Lorsque `DUPLISTATUS_PUBLIC_URL` est défini dans l'environnement, il remplace le paramètre enregistré (voir [Variables d'environnement](/installation/environment-variables)).

## Remplacer le destinataire SMTP {/* #override-smtp-recipient */}

L'option **Remplacer le destinataire SMTP** envoie le Résumé quotidien à une adresse différente de celle du destinataire dans les Paramètres e-mail. Laissez vide pour continuer à utiliser ce défaut. Vous pouvez également saisir des adresses séparées par des virgules. Chaque adresse reçoit le même résumé complet. La liste remplace le destinataire par défaut, donc incluez votre propre adresse si vous souhaitez continuer à le recevoir. La valeur est stockée dans la clé de configuration `daily_summary` (`smtpRecipient`) et est utilisée pour les envois planifiés, **Envoyer le résumé maintenant** et les nouvelles tentatives. Les API d'envoi n'acceptent toujours pas de destinataire dans la requête.

## Comportement de remplacement {/* #replacement-behaviour */}

Lorsque le Résumé quotidien est activé :

- les e-mails de téléversement et de retard destinés au destinataire e-mail par défaut ne sont pas envoyés
- les destinations e-mail supplémentaires dans les Notifications de sauvegarde continuent de recevoir les événements correspondants (le retard compte comme un Avertissement pour ce filtre)
- les notifications NTFY par tâche continuent
- les horodatages de retard ne sont pas avancés lorsque rien n'a été envoyé, de sorte que les alertes de retard peuvent reprendre immédiatement lorsque le mode est désactivé
- l'aperçu du modèle, les tests de transport et **Envoyer le résumé maintenant** fonctionnent toujours

**Envoyer le résumé maintenant** est une livraison supplémentaire. Cela ne consomme pas la prochaine occurrence planifiée.

## Résumés de groupe {/* #group-summaries */}

En plus du résumé complet, les **Résumés de groupe** peuvent envoyer un e-mail séparé pour un groupe de serveurs. Chaque groupe dispose d'au plus un rapport. Il utilise la même heure d'envoi UTC que le résumé complet, et il peut être activé alors que le résumé complet est désactivé. Il ne met pas en pause les e-mails par tâche et ne remplace pas le résumé complet de l'administrateur.

Ajouter un rapport en choisissant le groupe, en saisissant une ou plusieurs adresses e-mail, puis en enregistrant. La liste des groupes affiche le nombre de serveurs de chaque groupe, de la même manière que le filtre de groupe du tableau de bord. Les adresses sont vérifiées individuellement et chaque destinataire reçoit sa propre copie. L'objet commence par le Nom du groupe. Le corps utilise le même Modèle d'e-mail de résumé quotidien, avec des totaux et des tableaux limités aux Tâches de ce groupe. Un groupe vide, ou un groupe sans Tâches de Sauvegarde pour le moment, est Ignoré et la raison est indiquée sur le rapport. **Aperçu** affiche la Portée Actuel. **Envoyer maintenant** confirme le groupe, les Destinataires et le nombre de serveurs avant l'envoi. **Échec de la nouvelle tentative** renvoie le message stocké uniquement aux destinataires qui ne l'ont pas reçu. Modifier l'appartenance ou les destinataires, ou désactiver ou supprimer le rapport, arrête une nouvelle tentative En attente au lieu d'envoyer l'ancienne portée.

Les livraisons planifiées, **Envoyer le résumé maintenant** et les nouvelles tentatives sont enregistrées dans le [Journal d'audit](audit-logs-viewer.md) en tant que `daily_summary_sent` (Opérations système). L'enregistrement des paramètres est `daily_summary_updated` (Configuration).

## Modèles {/* #templates */}

Modifier le Modèle d'e-mail de résumé quotidien (Markdown) sous [Paramètres → Modèles](/user-guide/settings/notification-templates). L'objet Par défaut inclut `{summary_date}` ainsi que les totaux de Succès, Avertissement, en retard, Erreur et Fatal afin que la ligne de la boîte de réception résume l'instantané. En retard peut chevaucher les totaux de statut. Les corps d'e-mail pour Succès, Avertissement/Erreur, En retard et Résumé quotidien utilisent tous le Markdown. Le corps du Résumé quotidien Par défaut inclut `{server_group}` dans l'en-tête et le tableau d'aperçu. Le modèle Par défaut inclut `{duplistatus_link}` à la fin lorsqu'une URL du tableau de bord public est configurée sur cette Page ou via `DUPLISTATUS_PUBLIC_URL`. Les corps par défaut stockés non modifiés sont mis à niveau ; les modèles personnalisés sont conservés.

**Générer un aperçu** sur cette page ouvre la même boîte de dialogue d'aperçu que [Paramètres → Modèles](/user-guide/settings/notification-templates) : objet de l'e-mail ainsi que HTML de l'e-mail et Texte brut. Le HTML de l'e-mail suit le Thème Clair ou Sombre Actuel. L'aperçu en Texte brut et les tableaux de tâches conservent leurs colonnes alignées lorsque les libellés incluent des émojis.
