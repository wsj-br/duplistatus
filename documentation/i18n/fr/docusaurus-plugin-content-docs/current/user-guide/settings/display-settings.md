# Affichage {/* #display */}

Configurer les préférences de l'interface utilisateur et de l'affichage. Ces choix sont Enregistré sur le compte connecté, ils suivent donc l'Utilisateur sur différents navigateurs et restent en place après une Déconnexion, après l'effacement des données du site et après le redémarrage du conteneur.

![Paramètres d'affichage](../../assets/screen-settings-display.png)

<br/>

| Paramètre                 | Description                                         | Valeur par défaut  |
|:--------------------------|:----------------------------------------------------|:-------------------|
| **Taille de tableau**     | Nombre de lignes par page sur la page des détails du serveur. | 5 lignes           |
| **Afficher la version sur le tableau de bord** | Afficher ou masquer la version de duplicati sur les cartes du tableau de bord. Le tableau de bord affiche toujours la colonne Version. Également disponible dans [Versions de duplicati](duplicati-versions.md). | Activé |
| **Afficher le groupe sur le tableau de bord** | Afficher ou masquer le nom du groupe de serveurs sur les cartes du tableau de bord. Le badge reste masqué lorsqu'aucun groupe ne contient de serveur. | Activé |
| **Thème**                 | Choisir entre clair, sombre ou correspondre à l'apparence de votre système d'exploitation (préfère le mode clair/sombre). | Suivre le système d'exploitation si non défini |
| **Plage horaire du graphique**      | Intervalle de temps affiché dans les graphiques. Options disponibles : **1W** (7 derniers jours), **2W** (14 derniers jours), **1M** (30 derniers jours), **3M** (90 derniers jours). Vous pouvez également basculer la plage horaire directement depuis les en-têtes des graphiques. | 1 mois             |
| **Style de graphique**           | Choisir entre des graphiques à lignes lissées ou une visualisation en graphique à barres. Les deux modes utilisent une agrégation par compartiments temporels pour un affichage optimal. Vous pouvez également basculer directement depuis les en-têtes des graphiques. | Lignes lissées     |
| **Locale de formatage**         | Sélectionner une locale de formatage indépendante de la langue de votre interface utilisateur (416 locales prises en charge). Cela affecte la façon dont les dates, les heures et les nombres sont affichés. Les expressions de temps relatif (par exemple « dans 2 heures ») suivent la Locale de formatage, sauf si **Conserver le temps relatif dans la langue de l'interface** est activé. Un aperçu en direct inclut une date, une heure, un nombre et un exemple de temps relatif. Exemple : Langue de l'interface = Allemand, Locale de formatage = Anglais (Royaume-Uni) → Interface en allemand avec formats de date britanniques. | Basé sur la langue de l'interface |
| **Conserver le temps relatif dans la langue de l'interface** | Lorsqu'il est activé, les expressions telles que « dans 2 heures » suivent **Utilisateur → Langue** au lieu de la Locale de formatage. Les dates, heures et nombres utilisent toujours la Locale de formatage. Désactivé par défaut. | Désactivé |
| **Intervalle d'actualisation automatique** | Fréquence à laquelle les pages s'actualisent automatiquement.              | 1 minute           |
| **Ordre de tri des cartes**      | Comment les cartes du tableau de bord sont ordonnées. | Nom du serveur (a-z)  |
| **Par groupe d'abord**        | Lorsqu'il est activé, les cartes restent dans l'ordre des noms de groupe, avec les serveurs non groupés à la fin, et l'**Ordre de tri des cartes** s'applique à l'intérieur de chaque groupe. Lorsqu'il est désactivé, l'**Ordre de tri des cartes** s'applique à toute la liste des cartes. | Activé |
| **Début de semaine**         | Configurer quand la semaine commence.                     | Basé sur la locale    |

<br/>

:::tip
**Accès rapide** : Vous pouvez accéder rapidement à cette page en faisant un clic droit sur le bouton d'actualisation automatique dans la barre d'outils de l'application.
:::
