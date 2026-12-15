# Groupes de serveurs {/* #server-groups */}

Les administrateurs gèrent les groupes dans **Paramètres → Groupes de serveurs**. Chaque serveur appartient à Un groupe ou reste **Non groupé**. Ces mêmes groupes permettent de filtrer le tableau de bord, de limiter un Utilisateur et peuvent envoyer un Résumé quotidien.

![Groupes de serveurs](../../assets/screen-settings-server-groups.png)

## Afficher et déplacer des serveurs {/* #view-and-move-servers */}

La Page répertorie chaque groupe, y compris les groupes vides et **Non groupé**. Développez un groupe pour voir et sélectionner des serveurs individuels. Une case à cocher de groupe sélectionne chaque serveur de ce groupe, même quand il est réduit. **Tout sélectionner** sélectionne chaque serveur, y compris les serveurs non groupés et les serveurs dans des groupes réduits. **Nouveau groupe** et **Créer un groupe** se trouvent sur cette même ligne, avec un espace plus large après **Déplacer la sélection vers…**. Une case à cocher de groupe affiche une marque mixte quand seulement certains de ses serveurs sont sélectionnés.

Faites glisser un serveur par sa poignée sur l'en-tête d'un groupe. Un groupe réduit reste une cible de dépôt. Faire glisser un serveur sélectionné déplace l'ensemble de la sélection. Faire glisser un serveur qui n'est pas sélectionné déplace uniquement ce serveur. Déposer la sélection là où ces serveurs appartiennent déjà ne produit aucun effet. **Déplacer la sélection vers…** est la liste des groupes. En choisir un ouvre la même confirmation qu'un glisser-déposer. Aucune modification n'est enregistrée tant que vous ne confirmez pas, il est donc possible d'annuler si le groupe est incorrect.

La confirmation indique qui gagne ou perd l'accès, y compris l'accès à l'historique des sauvegardes existant, quels résumés quotidiens sont modifiés, et si les clés API de lecture gagnent ou perdent l'accès à ces serveurs. Les destinataires des e-mails de sauvegarde du groupe de destination remplacent les destinataires du groupe précédent. Les destinataires configurés sur le serveur ou la tâche de sauvegarde sont conservés. Rien n'est enregistré tant que vous ne confirmez pas. Si l'appartenance a changé après l'aperçu, le déplacement est rejeté et vous devez l'examiner à nouveau.

## Actions de groupe {/* #group-actions */}

Chaque groupe nommé comporte à côté de son nom les icônes Renommer, E-mail de sauvegarde et Supprimer. La suppression d’un groupe dissocie ses serveurs et conserve leur historique des sauvegardes. Les utilisateurs qui étaient limités à ce groupe ne voient aucun serveur tant qu’un administrateur ne leur réattribue pas l’accès. Un Résumé quotidien activé pour ce groupe s’arrête, et les envois passés sont conservés. Les clés API de lecture et de téléversement créées pour ce groupe sont désactivées et ne sont pas transformées en clés pour chaque serveur.

**Destinataires des e-mails de sauvegarde** est distinct de la liste des destinataires du Résumé quotidien. Les adresses indiquées ici sont ajoutées aux e-mails de résultat de sauvegarde éligibles et aux e-mails en retard, en plus des destinataires déjà configurés pour ce Serveur ou cette tâche. Une seule Copier est envoyée à la même adresse. Une liste vide ne change rien. NTFY reste inchangé.

## Page Serveurs {/* #servers-page */}

**Paramètres → Serveurs** affiche la liste des serveurs sous leur groupe dès qu'un groupe contient un serveur. **Gérer les groupes de serveurs**, à côté de **Enregistrer les modifications**, ouvre cette page.
