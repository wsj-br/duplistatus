# Modèles {/* #templates */}

**duplistatus** utilise quatre modèles pour les messages de notification. Les corps des e-mails sont au format Markdown (titres, listes, liens et tableaux). NTFY pour Succès, Avertissement/Erreur et Sauvegarde en retard utilise le même corps Markdown, envoyé avec `Markdown: yes` afin que les clients ntfy puissent le rendre. Tout tableau GFM omet sa ligne d'en-tête et envoie le corps sous forme de Texte brut, car ntfy ne rend pas les tableaux. Résumé quotidien est uniquement disponible par e-mail.

La page inclut un sélecteur de **Langue du modèle** qui définit la locale pour les modèles par défaut. Changer la langue met à jour la locale pour les nouvelles valeurs par défaut, mais cela ne change **pas** le texte des modèles existants. Pour appliquer une nouvelle langue à vos modèles, modifiez-les manuellement ou utilisez **Réinitialiser ce modèle par défaut** (pour l'onglet Actuel) ou **Tout réinitialiser par défaut** (pour tous les modèles).

![modèles de notification](../../assets/screen-settings-templates.png)

| Modèle           | Description                                         |
| :----------------- | :-------------------------------------------------- |
| **Succès**        | Utilisé lorsque les sauvegardes se terminent avec succès.            |
| **Avertissement/Erreur**  | Utilisé lorsque les sauvegardes se terminent avec des avertissements ou des erreurs. |
| **Sauvegarde en retard** | Utilisé lorsque les sauvegardes sont en retard.                      |
| **Résumé quotidien**  | Modèle d'e-mail Markdown pour l'instantané quotidien optionnel. |

<br/>

## Langue du modèle {/* #template-language */}

Un sélecteur de **Langue du modèle** en haut de la page vous permet de choisir la langue des modèles par défaut (anglais, allemand, français, espagnol, portugais, hindi et chinois simplifié). Changer la langue met à jour la locale pour les valeurs par défaut, mais les modèles personnalisés existants conservent leur texte Actuel jusqu'à ce que vous les mettiez à jour ou utilisiez l'un des boutons de réinitialisation.

<br/>

## Actions disponibles {/* #available-actions */}

| Bouton                                                              | Description                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton label="Enregistrer les paramètres du modèle" />                      | Enregistre les paramètres lors de la modification du modèle. Le bouton enregistre le modèle affiché (Succès, Avertissement/Erreur, Sauvegarde en retard ou Résumé quotidien). |
| <IconButton icon="lucide:send" label="Envoyer un test de notification"/>     | Vérifie le modèle après l'avoir mis à jour. Les variables seront remplacées par leurs noms pour le test. Pour les Notifications par e-mail, le Titre du modèle devient l'Objet de l'e-mail. Non disponible sur l'onglet Résumé quotidien. |
| <IconButton icon="lucide:rotate-ccw" label="Réinitialiser ce modèle par défaut"/> | Restaure le modèle par défaut pour le **modèle sélectionné** (l'onglet Actuel). N'oubliez pas d'Enregistrer après la réinitialisation. |
| <IconButton icon="lucide:rotate-ccw" label="Tout réinitialiser par défaut"/> | Restaure tous les modèles (Succès, Avertissement/Erreur, Sauvegarde en retard et Résumé quotidien) aux valeurs par défaut pour la Langue du modèle sélectionnée. N'oubliez pas d'Enregistrer après la réinitialisation. |

<br/>

## Variables {/* #variables */}

Les corps des e-mails sont au format Markdown. Les titres, listes, liens et tableaux sont pris en charge. Les valeurs des espaces réservés sont insérées sous forme de texte échappé et ne peuvent pas introduire de Markdown ou de HTML. Le HTML brut précédemment intégré dans les modèles personnalisés est désormais échappé. NTFY reçoit le même Markdown, à l'exception des tableaux GFM : la ligne d'en-tête est omise et les lignes du corps sont envoyées sous forme de Texte brut, pour toute disposition de colonne.

Les titres par défaut Succès, Avertissement/Erreur et en retard se terminent par `{server_group}`, et leurs corps utilisent le même style Markdown que le Résumé quotidien : un en-tête, des valeurs en gras et un tableau d'aperçu qui inclut une ligne Groupe. Les paramètres par défaut stockés non modifiés sont mis à niveau au chargement ; les Modèles personnalisés sont conservés.

Tous les modèles Succès, Avertissement/Erreur et Sauvegarde en retard prennent en charge des variables qui seront remplacées par des valeurs réelles. Le tableau suivant montre les variables disponibles :

| Variable               | Description                                     | Disponible dans     |
|:-----------------------|:------------------------------------------------|:-----------------|
| `{server_name}`        | Nom du serveur.                             | Succès, Avertissement, En retard |
| `{server_alias}`       | Alias du serveur.                            | Succès, Avertissement, En retard |
| `{server_note}`        | Note pour le serveur.                            | Succès, Avertissement, en retard |
| `{server_group}`       | Nom du groupe de serveurs. `-` quand aucun groupe ne contient de serveur, ou quand le serveur est non groupé. | Succès, Avertissement, en retard |
| `{server_url}`         | URL du serveur duplicati de configuration web   | Succès, Avertissement, en retard |
| `{backup_name}`        | Nom de la sauvegarde.                             | Succès, Avertissement, en retard |
| `{status}`             | État de la sauvegarde (Succès, Avertissement, Erreur, Fatal). | Succès, Avertissement |
| `{backup_date}`        | Date et heure de la sauvegarde.                    | Succès, Avertissement |
| `{duration}`           | Durée de la sauvegarde.                         | Succès, Avertissement |
| `{uploaded_size}`      | Quantité de données téléversées.                        | Succès, Avertissement |
| `{storage_size}`       | Informations sur l'utilisation du stockage.                      | Succès, Avertissement |
| `{available_versions}` | Nombre de versions de sauvegarde disponibles.            | Succès, Avertissement |
| `{file_count}`         | Nombre de fichiers traités.                      | Succès, Avertissement |
| `{file_size}`          | Taille totale des fichiers sauvegardés.                  | Succès, Avertissement |
| `{messages_count}`     | Nombre de messages.                             | Succès, Avertissement |
| `{warnings_count}`     | Nombre d'avertissements.                             | Succès, Avertissement |
| `{errors_count}`       | Nombre d'erreurs.                               | Succès, Avertissement |
| `{log_text}`           | Lignes de journal d'avertissement et d'erreur uniquement (pas les journaux d'information complets). NTFY utilise un court résumé et peut tronquer. | Succès, Avertissement |
| `{last_backup_date}`   | Date de la dernière sauvegarde.                        | en retard          |
| `{last_elapsed}`       | Temps écoulé depuis la dernière sauvegarde.             | en retard          |
| `{expected_date}`      | Date de sauvegarde prévue.                           | en retard          |
| `{expected_elapsed}`   | Temps écoulé depuis la date prévue.           | en retard          |
| `{backup_interval}`    | Chaîne d'intervalle (par ex. "1D", "2W", "1M").       | en retard          |
| `{overdue_tolerance}`  | Paramètre de tolérance pour les tâches en retard. | En retard |

Les modèles de Résumé quotidien utilisent un ensemble différent de variables pour l'instantané de l'état actuel :

| Variable | Description |
|:---------|:------------|
| `{summary_date}` | Date du calendrier local de l'instantané |
| `{generated_at}` | Heure à laquelle l'instantané a été généré |
| `{time_zone}` | Fuseau horaire IANA enregistré |
| `{server_group}` | Nom du groupe de serveurs. `-` sauf si chaque serveur dans l'instantané appartient au même groupe nommé. |
| `{server_count}` / `{job_count}` | Serveurs et tâches connues |
| `{success_count}` / `{warning_count}` / `{error_count}` / `{fatal_count}` / `{unknown_count}` / `{no_report_count}` | Catégories d'état mutuellement exclusives |
| `{overdue_count}` | Tâches en retard (indépendant de l'état ; peut chevaucher les catégories ci-dessus) |
| `{problem_table}` / `{all_jobs_table}` | Tableaux générés des tâches nécessitant une attention et de Tout les tâches. Colonnes : Serveur, Sauvegarde, En retard, Dernier état, Dernier résultat, Durée, Avertissements, Erreurs, Téléversé. |
| `{duplistatus_link}` | Lien vers le tableau de bord duplistatus (omis lorsqu'aucune URL publique n'est configurée). Préférez ceci aux liens Markdown créés manuellement. |
| `{duplistatus_url}` | Même URL que le Texte brut (vide lorsqu'aucune URL publique n'est configurée). |
| `{latest_uploaded_size}` / `{latest_source_size}` / `{latest_storage_size}` / `{latest_file_count}` / `{total_warnings}` / `{total_errors}` | Totaux des derniers résultats |

L'Objet par défaut de l'e-mail de Résumé quotidien est :

```text
Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal
```

Les objets par défaut stockés non modifiés sont mis à niveau vers ce format. Les objets personnalisés restent inchangés. `{unknown_count}` et `{no_report_count}` restent dans le corps de l'e-mail, pas dans l'objet par défaut.

L'en-tête du corps et le tableau d'aperçu par défaut du Résumé quotidien incluent `{server_group}`. Les corps par défaut stockés non modifiés sont mis à niveau vers ce format ; les corps personnalisés sont conservés.

Utilisez **Aperçu** pour restituer l'objet, le HTML et le texte brut de l'e-mail sans l'envoyer. Les aperçus de Succès, Avertissement/Erreur et en retard incluent également la charge utile Markdown de NTFY. L'aperçu s'ouvre dans une boîte de dialogue. Les boutons HTML de l'e-mail / Texte brut / NTFY se situent au-dessus de l'objet. Le HTML de l'e-mail suit le thème clair ou sombre actuel. Dans les tableaux en texte brut, chaque colonne est espacée selon la largeur d'affichage, afin que les emojis et autres caractères larges restent alignés dans une vue à police monospace.
