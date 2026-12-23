# Workflow zur Übersetzungspflege {/* #translation-maintenance-workflow */}

Allgemeine Dokumentationsbefehle (Build, Deploy, Screenshots, README-Generierung) finden Sie unter [Dokumentations-Tools](documentation-tools.md).

## Übersicht {/* #overview */}

Die Dokumentation verwendet Docusaurus i18n mit Englisch als Standard-Gebietsschema. Die Quelldokumentation befindet sich in `docs/`; Übersetzungen werden unter `i18n/{locale}/` geschrieben. Unterstützte Gebietsschemata: en-GB (Standard), fr, de, es, pt-BR, hi, zh-Hans.

**KI-Übersetzungen** für die App-Benutzeroberfläche, Docusaurus-Markdown/JSON, SVG-Assets und **Standard-Benachrichtigungsvorlagen** werden durch [**ai-i18n-tools**](https://www.npmjs.com/package/ai-i18n-tools) vom **Repository-Stammverzeichnis** aus gesteuert und in `ai-i18n-tools.config.json` (nicht innerhalb von `documentation/`) konfiguriert. Legen Sie `OPENROUTER_API_KEY` fest, wenn Sie Übersetzungsbefehle ausführen.

Um einen unveröffentlichten Checkout auf demselben Rechner zu testen (Standard `../ai-i18n-tools`), wechseln Sie die Abhängigkeit mit `pnpm i18n:tools --local` oder `./scripts/link-ai-i18n-tools.sh --local`. Dies verknüpft sowohl die CLI (`pnpm i18n:*`) als auch den `ai-i18n-tools/runtime` Import. Der Next.js-Entwicklungsserver folgt diesem parallelen Checkout automatisch; starten Sie `pnpm dev` nach dem Wechsel neu. Erstellen Sie das tools-Paket nach Quellcodeänderungen neu (`pnpm build` in diesem Checkout). Stellen Sie das neueste npm-Paket mit `--remote` wieder her. Committen Sie den `link:` Spezifizierer nicht.

## Wann sich die englische Dokumentation ändert {/* #when-english-documentation-changes */}

1. **Bearbeiten** Sie die Quelle in `documentation/docs/` (nur Englisch). Der Text der Landing-Page ist `documentation/src/landing/landing.html`.
2. **Docusaurus-UI-Strings** (Design-Beschriftungen, Navigationsleiste usw.): Führen Sie bei Bedarf `pnpm write-translations` in `documentation/` aus, damit `i18n/en/*.json` neue Schlüssel erkennt.
3. **Überschriften-IDs**: `pnpm write-heading-ids` (von `documentation/`).
4. **Übersetzen** Sie vom **Repository-Stammverzeichnis** aus (oder verwenden Sie die unten stehenden Verknüpfungen von `documentation/`):
   - `pnpm i18n:extract` — Aktualisieren Sie `src/locales/strings.json` von `t('…')` in der Next.js-App.
   - `pnpm i18n:translate:docs` — Übersetzen Sie Markdown, Docusaurus-Shell-JSON und das Landing-HTML gemäß Konfiguration in `documentation/i18n/` und `documentation/src/landing/i18n/`.
   - `pnpm i18n:translate:svg` — Übersetzen Sie SVGs unter `documentation/static/img` wie konfiguriert.
   - `pnpm i18n:translate:json` — Übersetzen Sie Standard-Benachrichtigungsvorlagen in `src/locales/templates/` von `en-GB.json`.
   - Oder führen Sie alles aus: `pnpm i18n:translate`.
5. **Build**: `cd documentation && pnpm build` (alle Gebietsschemata).

Innerhalb von `documentation/` sind dieselben Abläufe als `pnpm translate` → Root `i18n:translate` sowie `pnpm translate:docs`, `translate:ui`, `translate:svg`, `translate:status`, `i18n:extract`, `i18n:sync` verdrahtet.

## UI-Plurale {/* #ui-plurals */}

Kardinal-Plurale in der Next.js-App verwenden **ai-i18n-tools**, keine manuell geschriebenen `_one` / `_other`-Schlüssel.

Schreiben Sie einen englischen Quell-String (normalerweise den Plural) und übergeben Sie ein **einfaches Objektliteral** mit `plurals: true` und einer numerischen `count`:

```tsx
t("{{count}} backups selected", { plurals: true, count: selectedBackups.size })
```

Regeln:

- Verwenden Sie keine `item(s)`-Einschränkungen oder `count === 1 ? t('…') : t('…')`-Paare.
- Unabhängige **numerische** Zählungen erfordern separate `t()`-Aufrufe — eine Pluralachse kann nicht zwei Zahlen flexieren (zum Beispiel 1 Fehlgeschlagen und 2 Fehlgeschlagen). Verketten Sie die Fragmente:

```tsx
`${t("Tested {{count}} connections:", { plurals: true, count: total })} ` +
  `${t("{{count}} successful,", { plurals: true, count: successCount })} ` +
  `${t("{{count}} failed", { plurals: true, count: failureCount })}`
```

- Nicht-numerische Interpolationen (Namen, Bezeichnungen usw.) sind im selben Plural-String wie `{{count}}` zulässig.
- `pnpm i18n:extract` markiert die Katalogzeile `"plural": true`. `pnpm i18n:translate:ui` füllt CLDR-Formen aus und schreibt `src/locales/en-GB.json` (nur Plural-Schlüssel).
- `src/i18n.ts` und `src/lib/i18n-server.ts` laden diese Datei als `sourcePluralFlatBundle`, sodass englische Singular-/Pluralformen zur Laufzeit aufgelöst werden.

## Standard-Benachrichtigungsvorlagen {/* #default-notification-templates */}

Einstellungen → Vorlagen → **Reset** lädt Standards von `src/locales/templates/{locale}.json` (fest codiert in `src/lib/default-notification-templates.ts`). Gespeicherte Vorlagen befinden sich im Konfigurationsschlüssel `notification_templates`. Beim Laden ersetzt `getNotificationTemplates()` in `src/lib/db-utils.ts` eine gespeicherte Vorlage nur dann, wenn ihr Text noch mit einem vorherigen Standard in `src/lib/previous-defaults.ts` übereinstimmt. Angepasste Vorlagen bleiben erhalten.

Wenn Sie eine Standardvorlage ändern, notieren Sie zuerst die **Aktuell**-Standards und bearbeiten Sie dann die englische Quelle:

1. Kopieren Sie die aktuellen **Nachrichten**-Inhalte für Erfolgreich, Warnung/Fehler und überfällig aus jeder Datei in `src/locales/templates/` nach `previousTemplatesMessages`. Fügen Sie oben in diesem Array ein Objekt pro Gebietsschema hinzu. Verwenden Sie das `version`-Label `{package.json version}-{locale}`, zum Beispiel `1.6.0-en-GB`, und behalten Sie die gleiche Reihenfolge der Gebietsschemata wie bei den vorhandenen `1.5.0-*`-Einträgen bei: `en-GB`, `de`, `es`, `fr`, `pt-BR`, `hi`, `zh-Hans`. Kopieren Sie die Zeichenfolgen exakt, einschließlich des abschließenden Zeilenumbruchs. Der gespeicherte Feldname ist `sucess`.
2. Kopieren Sie die aktuelle **Nachricht** zur Täglichen Zusammenfassung aus jeder Gebietsschema-Datei nach `previousDailySummaryEmailMessages`. Wenn sich auch der Standard-**Betreff** der Täglichen Zusammenfassung ändert, kopieren Sie die aktuellen Betreffzeilen nach `previousDailySummaryEmailTitles`.
3. Bearbeiten Sie nur **`src/locales/templates/en-GB.json`** (englische Quelle).
4. Führen Sie **`pnpm i18n:translate:json`** (oder **`pnpm i18n:translate`**) vom Repository-Stammverzeichnis aus.
5. Überprüfen Sie die Diffs – Platzhalter wie `{backup_name}`, `{server_group}` und `{problem_table}` müssen unverändert bleiben; `priority` und `tags` werden von `keyPolicy` in `ai-i18n-tools.config.json` Übersprungen.
6. Führen Sie **`pnpm i18n:status`** aus, um die JSON-Blockabdeckung zu sehen.

Der Upgrade-Abgleich verwendet den gespeicherten Text, nicht das Versionslabel:

- Erfolgreich, Warnung/Fehler und überfällig werden nur anhand der **message** verglichen. Eine Übereinstimmung ersetzt die gesamte Vorlage, einschließlich des Titels, durch den aktuellen Standard für die gespeicherte Vorlagensprache.
- Tägliche Zusammenfassung wird zuerst anhand der **message** verglichen. Eine Übereinstimmung ersetzt die gesamte Vorlage der Täglichen Zusammenfassung. Wenn nur der gespeicherte Betreff mit einem vorherigen Standard-Titel übereinstimmt, wird nur der Betreff ersetzt.

Beziehen Sie jedes Gebietsschema ein. Ein gespeicherter deutscher Standard wird nur aktualisiert, wenn dieser deutsche Hauptteil in `previous-defaults.ts` aufgeführt ist.

Siehe den [ai-i18n-tools JSON-Leitfaden](https://wsj-br.github.io/ai-i18n-tools/guide/json.html) für Flags (`--locale`, `--force` usw.).

## Landing-Page-HTML {/* #landing-page-html */}

Der Body der Homepage der Dokumentation ist eine einzelne englische HTML-Datei, keine React-Abschnittskomponenten.

1. Bearbeiten Sie **`documentation/src/landing/landing.html`** (und `documentation/src/landing/landing.css` für das Layout). Behalten Sie die Hash-IDs `features`, `dashboard`, `workflow`, `security` und `install` bei.
2. Führen Sie **`pnpm i18n:translate:docs`** vom Repository-Stammverzeichnis aus (oder `pnpm translate:docs` von `documentation/`).
3. Generierte Kopien werden in **`documentation/src/landing/i18n/{locale}/landing.html`** geschrieben. Bearbeiten Sie diese Dateien nicht manuell.

`translate-docs` verwendet die [HTML-Seiten](https://wsj-br.github.io/ai-i18n-tools/guide/documents/html-pages.html)-Pipeline: sichtbarer Text sowie `alt` / `title` / `aria-label` werden übersetzt; `<pre>` und `<code>` bleiben auf Englisch. Navbar-Beschriftungen und der Seitentitel bleiben in Docusaurus `Translate` (`homepage.nav.*`, `homepage.meta.*`).

Fügen Sie dieser Datei keine `data-i18n`-Marker hinzu und führen Sie sie nicht unter `ui.sourceRoots` auf. Dieselbe HTML-Datei darf nicht sowohl in der Dokumenten-Pipeline als auch in der UI-Strings-Pipeline enthalten sein.

## Glossar {/* #glossary */}

- **UI-Terminologie** für die Dokumentation stammt aus jedem `ui[]`-Katalog, wobei `uiGlossary` aktiviert bleibt (der Standard). Der Next.js-App-Katalog ist `src/locales/strings.json` (erstellt von `pnpm i18n:extract`). Setzen Sie nicht `glossary.uiGlossary`; dieser Schlüssel wird abgelehnt.
- **Überschreibungen** befinden sich in `documentation/glossary-user.csv` (`glossary.userGlossary` in der Konfiguration). Siehe die [ai-i18n-tools Glossar-Dokumentation](https://github.com/wsj-br/ai-i18n-tools/blob/main/docs/GETTING_STARTED.md) für das Spaltenformat.
- Generieren Sie eine CSV-Vorlage: `pnpm i18n:glossary-generate` (Stammverzeichnis).

## Cache {/* #cache */}

Der Übersetzungscache für ai-i18n-tools befindet sich unter `.translation-cache/` im Repository-Stammverzeichnis (`cacheDir` in `ai-i18n-tools.config.json`). Er wird von git ignoriert. Verwenden Sie `pnpm i18n:status` und die Cache-Flags des CLI `--force` gemäß der [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools)-Dokumentation, wenn Sie eine vollständige Aktualisierung benötigen.

## Überschriften-IDs und Anker {/* #heading-ids-and-anchors */}

Verwenden Sie explizite IDs, damit Links über Sprachen hinweg stabil bleiben. Bevorzugen Sie die MDX-Kommentarsyntax (`pnpm write-heading-ids` verwendet `--syntax mdx-comment`):

```markdown
## This is a heading {/* #this-is-a-heading */}
```

Setzen Sie IDs auf `h2` und darunter. Docusaurus `write-heading-ids` überspringt `h1` (den Seiten-/Seitenleistentitel). `documentation/docusaurus.config.ts` entfernt ebenfalls Überschriften-ID-Kommentare aus abgeleiteten Titeln, da die Docusaurus-Metadatenextraktion weiterhin nur klassische `{#id}` entfernt.

```bash
cd documentation
pnpm write-heading-ids
```

## Ignorierlisten {/* #ignore-lists */}

Verwenden Sie `.translate-ignore` im Repository-Stammverzeichnis (ähnliches Konzept wie `.gitignore`) für Pfade, die der Dokumentenübersetzer überspringen soll, falls Sie eine für Ihren Workflow hinzufügen.

## Docusaurus-Design JSON {/* #docusaurus-theme-json */}

`pnpm write-translations` extrahiert Docusaurus-UI-Strings in `documentation/i18n/en/`. Der **ai-i18n-tools** `translate-docs`-Schritt (mit `markdownOutput.style: "docusaurus"`) füllt übersetztes JSON unter jeder Sprache neben Markdown, gemäß `ai-i18n-tools.config.json`.

## Fehlerbehebung {/* #troubleshooting */}

- `OPENROUTER_API_KEY` **Nicht festgelegt** — exportieren Sie es oder fügen Sie es `.env.local` im Repository-Stammverzeichnis hinzu.
- **Modell / Qualität** — passen Sie `openrouter.translationModels` und zugehörige Optionen in `ai-i18n-tools.config.json` an.
- **Glossar** — bearbeiten Sie `documentation/glossary-user.csv` oder generieren Sie UI-Strings neu und führen Sie Extraktion + Übersetzung erneut aus.

## Hinzufügen einer neuen Sprache {/* #adding-a-new-language */}

1. Fügen Sie die Sprache zu Docusaurus `i18n.locales` und `localeConfigs` in `documentation/docusaurus.config.ts` hinzu.
2. Fügen Sie dieselbe Sprache zu `targetLocales` in `ai-i18n-tools.config.json` (Repository-Stammverzeichnis) hinzu.
3. Führen Sie `pnpm i18n:generate-ui-languages` im Stammverzeichnis aus, dann bei Bedarf `pnpm i18n:extract` / Übersetzungsbefehle.
