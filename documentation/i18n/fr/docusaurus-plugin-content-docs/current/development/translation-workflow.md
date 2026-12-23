# Flux de travail de maintenance des traductions {/* #translation-maintenance-workflow */}

Pour les commandes de documentation générale (build, déploiement, captures d'écran, génération de README), consultez [Documentation Tools](documentation-tools.md).

## Aperçu {/* #overview */}

La documentation utilise Docusaurus i18n avec l'anglais comme langue par défaut. La documentation source se trouve dans `docs/` ; les traductions sont rédigées sous `i18n/{locale}/`. Langues prises en charge : en-GB (par défaut), fr, de, es, pt-BR, hi, zh-Hans.

La **traduction par IA** pour l'interface utilisateur de l'application, le markdown/JSON de Docusaurus, les ressources SVG et les **Modèles de notification par défaut** est gérée par [**ai-i18n-tools**](https://www.npmjs.com/package/ai-i18n-tools) depuis la **racine du dépôt**, configurée dans `ai-i18n-tools.config.json` (pas à l'intérieur de `documentation/`). Définissez `OPENROUTER_API_KEY` lors de l'exécution des commandes de traduction.

Pour essayer un checkout non publié sur la même machine (`../ai-i18n-tools` par défaut), basculez la dépendance avec `pnpm i18n:tools --local` ou `./scripts/link-ai-i18n-tools.sh --local`. Cela lie à la fois la CLI (`pnpm i18n:*`) et l'importation `ai-i18n-tools/runtime`. Le serveur de développement Next.js suit automatiquement ce checkout frère ; redémarrez `pnpm dev` après le basculement. Recompilez le package d'outils après des modifications de la source (`pnpm build` dans ce checkout). Restaurez le dernier package npm avec `--remote`. Ne validez pas le spécificateur `link:`.

## Quand la documentation anglaise change {/* #when-english-documentation-changes */}

1. **Modifier la source** dans `documentation/docs/` (anglais uniquement). Le texte de la page d'accueil est `documentation/src/landing/landing.html`.
2. **Chaînes de l'interface utilisateur Docusaurus** (étiquettes de thème, barre de navigation, etc.) : si nécessaire, exécutez `pnpm write-translations` dans `documentation/` afin que `i18n/en/*.json` récupère les nouvelles clés.
3. **ID de titre** : `pnpm write-heading-ids` (depuis `documentation/`).
4. **Traduire** depuis la **racine du dépôt** (ou utilisez les raccourcis ci-dessous depuis `documentation/`) :
   - `pnpm i18n:extract` — actualiser `src/locales/strings.json` depuis `t('…')` dans l'application Next.js.
   - `pnpm i18n:translate:docs` — traduire le markdown, le JSON du shell Docusaurus et le HTML de la page d'accueil en `documentation/i18n/` et `documentation/src/landing/i18n/` selon la configuration.
   - `pnpm i18n:translate:svg` — traduire les SVG sous `documentation/static/img` comme configuré.
   - `pnpm i18n:translate:json` — traduire les modèles de notification par défaut dans `src/locales/templates/` depuis `en-GB.json`.
   - Ou tout exécuter : `pnpm i18n:translate`.
5. **Build** : `cd documentation && pnpm build` (toutes les langues).

Depuis `documentation/`, les mêmes flux sont câblés en tant que `pnpm translate` → racine `i18n:translate`, plus `pnpm translate:docs`, `translate:ui`, `translate:svg`, `translate:status`, `i18n:extract`, `i18n:sync`.

## Pluriels de l'interface utilisateur {/* #ui-plurals */}

Les pluriels cardinaux dans l'application Next.js utilisent **ai-i18n-tools**, et non des clés `_one` / `_other` écrites à la main.

Écrivez une chaîne source anglaise (généralement le pluriel) et passez un **littéral d'objet simple** avec `plurals: true` et un `count` numérique :

```tsx
t("{{count}} backups selected", { plurals: true, count: selectedBackups.size })
```

Règles :

- N'utilisez pas de haies `item(s)` ou de paires `count === 1 ? t('…') : t('…')`.
- Les comptes **numériques** indépendants nécessitent des appels `t()` distincts — un axe de pluriel ne peut pas gérer deux nombres (par exemple 1 réussi et 2 échec). Concaténez les fragments :

```tsx
`${t("Tested {{count}} connections:", { plurals: true, count: total })} ` +
  `${t("{{count}} successful,", { plurals: true, count: successCount })} ` +
  `${t("{{count}} failed", { plurals: true, count: failureCount })}`
```

- Les interpolations non numériques (noms, libellés, etc.) sont acceptables dans la même chaîne plurielle que `{{count}}`.
- `pnpm i18n:extract` marque la ligne de catalogue `"plural": true`. `pnpm i18n:translate:ui` remplit les formulaires CLDR et écrit `src/locales/en-GB.json` (clés plurielles uniquement).
- `src/i18n.ts` et `src/lib/i18n-server.ts` chargent ce fichier en tant que `sourcePluralFlatBundle` afin que le singulier/pluriel anglais soit résolu au moment de l'exécution.

## Modèles de notification par défaut {/* #default-notification-templates */}

Paramètres → Modèles → **Réinitialiser** charge les valeurs par défaut depuis `src/locales/templates/{locale}.json` (codées en dur dans `src/lib/default-notification-templates.ts`). Les modèles enregistrés résident dans la clé de configuration `notification_templates`. Au chargement, `getNotificationTemplates()` dans `src/lib/db-utils.ts` remplace un modèle enregistré uniquement lorsque son texte correspond encore à un précédent défaut dans `src/lib/previous-defaults.ts`. Les modèles personnalisés sont conservés.

Quand vous modifiez un modèle par défaut, enregistrez d'abord les valeurs **actuelles** par défaut, puis modifiez la source anglaise :

1. Copier les corps de **message** de Succès, Avertissement/Erreur et en retard actuels de chaque fichier dans `src/locales/templates/` vers `previousTemplatesMessages`. Ajouter un objet par locale en haut de ce tableau. Utiliser le libellé `version` `{package.json version}-{locale}`, par exemple `1.6.0-en-GB`, et conserver le même ordre de locale que les entrées `1.5.0-*` existantes : `en-GB`, `de`, `es`, `fr`, `pt-BR`, `hi`, `zh-Hans`. Copier les chaînes exactement, y compris le saut de ligne final. Le nom du champ stocké est `sucess`.
2. Copier le **message** de Résumé quotidien actuel de chaque fichier de locale vers `previousDailySummaryEmailMessages`. Si l'**objet** de Résumé quotidien par défaut change également, copier les objets actuels dans `previousDailySummaryEmailTitles`.
3. Modifier **`src/locales/templates/en-GB.json`** uniquement (source anglaise).
4. Exécuter **`pnpm i18n:translate:json`** (ou **`pnpm i18n:translate`**) depuis la racine du dépôt.
5. Examiner les diffs — les espaces réservés tels que `{backup_name}`, `{server_group}` et `{problem_table}` doivent rester inchangés ; `priority` et `tags` sont ignorés par `keyPolicy` dans `ai-i18n-tools.config.json`.
6. Exécuter **`pnpm i18n:status`** pour voir la couverture du bloc JSON.

La mise à niveau des utilisations correspondantes utilise le texte stocké, et non le libellé de version :

- Succès, Avertissement/Erreur et en retard sont comparés par **message** uniquement. Une correspondance remplace l'intégralité du modèle, y compris le titre, par la valeur par défaut actuelle pour la Langue du modèle enregistrée.
- Le Résumé quotidien est comparé par **message** en premier. Une correspondance remplace l'intégralité du modèle de Résumé quotidien. Si seul l'objet stocké correspond à un Titre par défaut précédent, seul l'objet est remplacé.

Inclure chaque locale. Une valeur par défaut allemande stockée est mise à niveau uniquement lorsque ce corps allemand est listé dans `previous-defaults.ts`.

Consultez le [guide JSON ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/guide/json.html) pour les indicateurs (`--locale`, `--force`, etc.).

## HTML de la page d'accueil {/* #landing-page-html */}

Le corps de la Homepage de la documentation est un fichier HTML anglais unique, et non des composants de section React.

1. Modifier **`documentation/src/landing/landing.html`** (et `documentation/src/landing/landing.css` pour la mise en page). Conserver les identifiants de hachage `features`, `dashboard`, `workflow`, `security` et `install`.
2. Exécuter **`pnpm i18n:translate:docs`** depuis la racine du dépôt (ou `pnpm translate:docs` depuis `documentation/`).
3. Les copies générées sont écrites dans **`documentation/src/landing/i18n/{locale}/landing.html`**. Ne pas modifier ces fichiers manuellement.

`translate-docs` utilise le pipeline [HTML pages](https://wsj-br.github.io/ai-i18n-tools/guide/documents/html-pages.html) : le texte visible et `alt` / `title` / `aria-label` sont traduits ; `<pre>` et `<code>` restent en anglais. Les libellés de la barre de navigation et le Titre de la page restent dans `Translate` de Docusaurus (`homepage.nav.*`, `homepage.meta.*`).

Ne pas ajouter de marqueurs `data-i18n` à ce fichier, et ne pas le lister sous `ui.sourceRoots`. Le même fichier HTML ne doit pas figurer à la fois dans le pipeline des documents et dans le pipeline des chaînes d'interface utilisateur.

## Glossaire {/* #glossary */}

- La **terminologie de l'interface utilisateur** pour la documentation provient de chaque catalogue `ui[]` avec `uiGlossary` Activé (Par défaut). Le catalogue de l'application Next.js est `src/locales/strings.json` (produit par `pnpm i18n:extract`). Ne pas définir `glossary.uiGlossary` ; cette clé est rejetée.
- Les **remplacements** se trouvent dans `documentation/glossary-user.csv` (`glossary.userGlossary` dans la configuration). Voir la documentation du glossaire [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools/blob/main/docs/GETTING_STARTED.md) pour le format des colonnes.
- Générer un modèle CSV : `pnpm i18n:glossary-generate` (racine).

## Cache {/* #cache */}

Le cache de traduction pour ai-i18n-tools se trouve sous `.translation-cache/` à la racine du dépôt (`cacheDir` dans `ai-i18n-tools.config.json`). Il est ignoré par git. Utiliser `pnpm i18n:status` et les indicateurs `--force` / cache de la CLI selon la documentation de [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) quand une actualisation complète est nécessaire.

## Identifiants de titre et ancres {/* #heading-ids-and-anchors */}

Utiliser des identifiants explicites pour que les liens restent Stable entre les langues. Préférer la syntaxe de commentaire MDX (`pnpm write-heading-ids` utilise `--syntax mdx-comment`) :

```markdown
## This is a heading {/* #this-is-a-heading */}
```

Placer les identifiants sur `h2` et en dessous. `write-heading-ids` de Docusaurus ignore `h1` (le Titre de la page/barre latérale). `documentation/docusaurus.config.ts` supprime également les commentaires d'identifiant de titre des titres déduits, car l'extraction de métadonnées de Docusaurus ne supprime toujours que le `{#id}` classique.

```bash
cd documentation
pnpm write-heading-ids
```

## Listes d'exclusion {/* #ignore-lists */}

Utiliser `.translate-ignore` à la racine du dépôt (même principe que `.gitignore`) pour les chemins que le traducteur de documents doit ignorer, si vous en ajoutez un pour votre flux de travail.

## JSON du thème Docusaurus {/* #docusaurus-theme-json */}

`pnpm write-translations` extrait les chaînes d'interface utilisateur de Docusaurus dans `documentation/i18n/en/`. L'étape `translate-docs` de **ai-i18n-tools** (avec `markdownOutput.style: "docusaurus"`) remplit le JSON traduit sous chaque Langue aux côtés du markdown, selon `ai-i18n-tools.config.json`.

## Dépannage {/* #troubleshooting */}

- `OPENROUTER_API_KEY` **Non défini** — exportez-le ou ajoutez-le à `.env.local` à la racine du dépôt.
- **Modèle / qualité** — ajustez `openrouter.translationModels` et les options associées dans `ai-i18n-tools.config.json`.
- **Glossaire** — modifiez `documentation/glossary-user.csv` ou régénérez les chaînes de l'interface utilisateur et relancez l'extraction + traduction.

## Ajouter une nouvelle langue {/* #adding-a-new-language */}

1. Ajouter la locale à `i18n.locales` et `localeConfigs` de Docusaurus dans `documentation/docusaurus.config.ts`.
2. Ajouter la même locale à `targetLocales` dans `ai-i18n-tools.config.json` (racine du dépôt).
3. Exécuter `pnpm i18n:generate-ui-languages` à la racine, puis les commandes `pnpm i18n:extract` / traduction selon les besoins.
