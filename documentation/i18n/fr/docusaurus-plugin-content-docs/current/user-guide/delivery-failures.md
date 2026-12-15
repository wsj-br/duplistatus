# Échecs de distribution {/* #delivery-failures */}

Un bouton <IconButton icon="lucide:siren" tone="alert" /> avec une teinte rouge clair apparaît dans la [barre d'outils de l'application](overview.md#application-toolbar) pour les administrateurs lorsqu'une distribution par e-mail ou NTFY échoue. Il reste masqué lorsque les deux canaux fonctionnent correctement et n'est pas affiché sur la page de connexion. Les utilisateurs standard ne le voient pas.

![Échecs de distribution](../assets/screen-delivery-failures.png)

Ouvrez le bouton pour afficher une carte par canal en échec (E-mail, NTFY), et non une ligne pour chaque entrée d'audit. Chaque carte affiche :

- L'erreur, et une **Erreur d'origine** en police à chasse fixe lorsque la réponse SMTP a été enregistrée
- L'Hôte SMTP ou le Sujet NTFY
- L'Heure du dernier échec
- Le nombre de distributions ayant échoué depuis la Dernière réussite, ou depuis que vous avez Effacer ce canal

**Ouvrir les paramètres d'e-mail** redirige vers [Paramètres → E-mail](settings/email-settings.md). **Ouvrir les paramètres NTFY** redirige vers [Paramètres → NTFY](settings/ntfy-settings.md).

**Fermer** ferme uniquement le panneau. **Effacer** masque les canaux listés jusqu'à ce qu'un nouvel échec soit enregistré, même si le texte de l'erreur est identique. Une distribution réussie ultérieure maintient le bouton masqué. Cela inclut `email_sent`, `notification_sent` et l'envoi réussi d'un [Résumé quotidien](settings/daily-summary-settings.md) pour ce canal.
