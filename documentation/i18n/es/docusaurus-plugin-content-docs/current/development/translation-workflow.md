# Flujo de trabajo de mantenimiento de traducciones {/* #translation-maintenance-workflow */}

Para comandos generales de documentación (compilación, despliegue, capturas de pantalla, generación de README), consulte [Documentation Tools](documentation-tools.md).

## Resumen {/* #overview */}

La documentación utiliza i18n de Docusaurus con inglés como configuración regional Predeterminada. La documentación fuente reside en `docs/`; las traducciones se escriben en `i18n/{locale}/`. Configuraciones regionales admitidas: en-GB (predeterminada), fr, de, es, pt-BR, hi, zh-Hans.

La **traducción por IA** para la interfaz de usuario de la aplicación, Markdown/JSON de Docusaurus, recursos SVG y **plantillas de notificación Predeterminadas** se gestiona mediante [**ai-i18n-tools**](https://www.npmjs.com/package/ai-i18n-tools) desde la **raíz del repositorio**, configurada en `ai-i18n-tools.config.json` (no dentro de `documentation/`). Establezca `OPENROUTER_API_KEY` al ejecutar comandos de traducción.

Para probar una comprobación no publicada en la misma máquina (`../ai-i18n-tools` Predeterminada), cambie la dependencia con `pnpm i18n:tools --local` o `./scripts/link-ai-i18n-tools.sh --local`. Esto vincula tanto la CLI (`pnpm i18n:*`) como la importación de `ai-i18n-tools/runtime`. El servidor de desarrollo de Next.js sigue esa comprobación hermana automáticamente; reinicie `pnpm dev` después de cambiar. Recompile el paquete de herramientas después de realizar cambios en el código fuente (`pnpm build` en esa comprobación). Restaure el paquete npm más reciente con `--remote`. No confirme el especificador `link:`.

## Cuándo cambia la documentación en inglés {/* #when-english-documentation-changes */}

1. **Editar** la fuente en `documentation/docs/` (solo en inglés). El texto de la página de inicio es `documentation/src/landing/landing.html`.
2. **Cadenas de la interfaz de usuario de Docusaurus** (etiquetas de tema, barra de navegación, etc.): si es necesario, ejecute `pnpm write-translations` en `documentation/` para que `i18n/en/*.json` detecte nuevas claves.
3. **IDs de encabezado**: `pnpm write-heading-ids` (desde `documentation/`).
4. **Traducir** desde la **raíz del repositorio** (o utilice los accesos directos a continuación desde `documentation/`):
   - `pnpm i18n:extract` — Actualizar `src/locales/strings.json` desde `t('…')` en la aplicación Next.js.
   - `pnpm i18n:translate:docs` — traducir Markdown, JSON del shell de Docusaurus y el HTML de la página de inicio a `documentation/i18n/` y `documentation/src/landing/i18n/` según la configuración.
   - `pnpm i18n:translate:svg` — traducir archivos SVG en `documentation/static/img` según lo configurado.
   - `pnpm i18n:translate:json` — traducir las plantillas de notificación Predeterminadas en `src/locales/templates/` desde `en-GB.json`.
   - O ejecute todo: `pnpm i18n:translate`.
5. **Compilar**: `cd documentation && pnpm build` (todos los idiomas).

Desde `documentation/`, los mismos flujos están conectados como `pnpm translate` → raíz `i18n:translate`, además de `pnpm translate:docs`, `translate:ui`, `translate:svg`, `translate:status`, `i18n:extract`, `i18n:sync`.

## Plurales de la interfaz de usuario {/* #ui-plurals */}

Los plurales cardinales en la aplicación Next.js utilizan **ai-i18n-tools**, no claves `_one` / `_other` escritas a mano.

Escriba una cadena fuente en inglés (normalmente el plural) y pase un **objeto literal simple** con `plurals: true` y un valor numérico `count`:

```tsx
t("{{count}} backups selected", { plurals: true, count: selectedBackups.size })
```

Reglas:

- No utilice delimitadores `item(s)` o pares `count === 1 ? t('…') : t('…')`.
- Los conteos **numéricos** independientes necesitan llamadas `t()` separadas; un eje plural no puede flexionar dos números (por ejemplo, 1 correcto y 2 Error). Concatene los fragmentos:

```tsx
`${t("Tested {{count}} connections:", { plurals: true, count: total })} ` +
  `${t("{{count}} successful,", { plurals: true, count: successCount })} ` +
  `${t("{{count}} failed", { plurals: true, count: failureCount })}`
```

- Las interpolaciones no numéricas (nombres, etiquetas, etc.) funcionan bien en la misma cadena plural que `{{count}}`.
- `pnpm i18n:extract` marca la fila del catálogo `"plural": true`. `pnpm i18n:translate:ui` completa los formularios CLDR y escribe `src/locales/en-GB.json` (solo claves plurales).
- `src/i18n.ts` y `src/lib/i18n-server.ts` cargan ese archivo como `sourcePluralFlatBundle` para que el singular/plural en inglés se resuelva en tiempo de ejecución.

## Plantillas de notificación Predeterminadas {/* #default-notification-templates */}

Configuración → Plantillas → **Restablecer** carga los valores predeterminados desde `src/locales/templates/{locale}.json` (integrados en `src/lib/default-notification-templates.ts`). Las plantillas almacenadas residen en la clave de configuración `notification_templates`. Al cargar, `getNotificationTemplates()` en `src/lib/db-utils.ts` reemplaza una plantilla almacenada solo cuando su texto todavía coincide con un valor predeterminado anterior en `src/lib/previous-defaults.ts`. Las plantillas personalizadas se conservan.

Cuando cambie una plantilla predeterminada, registre primero los valores predeterminados **actuales** y, a continuación, edite la fuente en inglés:

1. Copiar los cuerpos de los **mensajes** de Correcto, Advertencia/Error y atrasada de cada archivo en `src/locales/templates/` a `previousTemplatesMessages`. Añadir un objeto por configuración regional en la parte superior de esa matriz. Usar la etiqueta `version` `{package.json version}-{locale}`, por ejemplo `1.6.0-en-GB`, y mantener el mismo orden de configuración regional que las entradas `1.5.0-*` existentes: `en-GB`, `de`, `es`, `fr`, `pt-BR`, `hi`, `zh-Hans`. Copiar las cadenas exactamente, incluido el salto de línea final. El nombre del campo almacenado es `sucess`.
2. Copiar el **mensaje** del Resumen diario actual de cada archivo de configuración regional a `previousDailySummaryEmailMessages`. Si el **asunto** del Resumen diario predeterminado también cambia, copiar los asuntos actuales a `previousDailySummaryEmailTitles`.
3. Editar **`src/locales/templates/en-GB.json`** solo (fuente en inglés).
4. Ejecutar **`pnpm i18n:translate:json`** (o **`pnpm i18n:translate`**) desde la raíz del repositorio.
5. Revisar las diferencias: los marcadores de posición como `{backup_name}`, `{server_group}` y `{problem_table}` deben permanecer sin cambios; `priority` y `tags` son Omitido por `keyPolicy` en `ai-i18n-tools.config.json`.
6. Ejecutar **`pnpm i18n:status`** para ver la cobertura del bloque JSON.

La actualización de coincidencias utiliza el texto almacenado, no la etiqueta de Versión:

- Correcto, Advertencia/Error y atrasada se comparan solo por **mensaje**. Una coincidencia reemplaza toda la plantilla, incluido el Título, con el valor predeterminado actual para el Idioma de la plantilla guardado.
- El Resumen diario se compara primero por **mensaje**. Una coincidencia reemplaza toda la plantilla del Resumen diario. Si solo el asunto almacenado coincide con un Título predeterminado anterior, solo se reemplaza el asunto.

Incluir cada configuración regional. Un valor predeterminado alemán almacenado se actualiza solo cuando ese cuerpo en alemán aparece en `previous-defaults.ts`.

Consulte la [guía JSON de ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/guide/json.html) para ver las banderas (`--locale`, `--force`, etc.).

## HTML de la página de inicio {/* #landing-page-html */}

El cuerpo de la Homepage de la documentación es un único archivo HTML en inglés, no componentes de sección de React.

1. Editar **`documentation/src/landing/landing.html`** (y `documentation/src/landing/landing.css` para el diseño). Mantenga los ID de hash `features`, `dashboard`, `workflow`, `security` y `install`.
2. Ejecute **`pnpm i18n:translate:docs`** desde la raíz del repositorio (o `pnpm translate:docs` desde `documentation/`).
3. Las copias generadas se escriben en **`documentation/src/landing/i18n/{locale}/landing.html`**. No edite esos archivos manualmente.

`translate-docs` Usos el pipeline de [HTML pages](https://wsj-br.github.io/ai-i18n-tools/guide/documents/html-pages.html): el texto visible y `alt` / `title` / `aria-label` se traducen; `<pre>` y `<code>` permanecen en inglés. Las etiquetas de la barra de navegación y el Título de la página permanecen en `Translate` de Docusaurus (`homepage.nav.*`, `homepage.meta.*`).

No añada marcadores `data-i18n` a este archivo, y no lo incluya en `ui.sourceRoots`. El mismo archivo HTML no debe estar tanto en el pipeline de documentos como en el pipeline de cadenas de la interfaz de usuario.

## Glosario {/* #glossary */}

- **Terminología de la interfaz de usuario** para la documentación proviene de cada catálogo `ui[]` con `uiGlossary` Activado (la opción Predeterminada). El catálogo de la aplicación Next.js es `src/locales/strings.json` (producido por `pnpm i18n:extract`). No establezca `glossary.uiGlossary`; esa clave es rechazada.
- Las **anulaciones** residen en `documentation/glossary-user.csv` (`glossary.userGlossary` en la configuración). Consulte la documentación del glosario de [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools/blob/main/docs/GETTING_STARTED.md) para conocer el formato de columna.
- Generar una plantilla CSV: `pnpm i18n:glossary-generate` (raíz).

## Caché {/* #cache */}

La caché de traducción para ai-i18n-tools se encuentra bajo `.translation-cache/` en la raíz del repositorio (`cacheDir` en `ai-i18n-tools.config.json`). Está ignorada por git. Utilice `pnpm i18n:status` y las banderas de caché / `--force` de la CLI según la documentación de [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) cuando necesite una Actualizar completa.

## ID de encabezado y anclas {/* #heading-ids-and-anchors */}

Utilice ID explícitos para que los enlaces permanezcan Estable entre idiomas. Prefiera la sintaxis de comentarios MDX (`pnpm write-heading-ids` Usos `--syntax mdx-comment`):

```markdown
## This is a heading {/* #this-is-a-heading */}
```

Coloque los ID en `h2` y debajo. `write-heading-ids` de Docusaurus omite `h1` (el Título de la página/barra lateral). `documentation/docusaurus.config.ts` también elimina los comentarios de ID de encabezado de los títulos inferidos, porque la extracción de metadatos de Docusaurus todavía solo elimina el `{#id}` clásico.

```bash
cd documentation
pnpm write-heading-ids
```

## Listas de exclusión {/* #ignore-lists */}

Utilice `.translate-ignore` en la raíz del repositorio (la misma idea que `.gitignore`) para las rutas que el traductor de documentos debe omitir, si añade una para su flujo de trabajo.

## JSON del tema de Docusaurus {/* #docusaurus-theme-json */}

`pnpm write-translations` extrae las cadenas de la interfaz de usuario de Docusaurus en `documentation/i18n/en/`. El paso `translate-docs` de **ai-i18n-tools** (con `markdownOutput.style: "docusaurus"`) rellena el JSON traducido bajo cada idioma junto con markdown, según `ai-i18n-tools.config.json`.

## Solución de problemas {/* #troubleshooting */}

- `OPENROUTER_API_KEY` **No establecido** — expórtelo o añádalo a `.env.local` en la raíz del repositorio.
- **Modelo / calidad** — ajuste `openrouter.translationModels` y las opciones relacionadas en `ai-i18n-tools.config.json`.
- **Glosario** — Editar `documentation/glossary-user.csv` o vuelva a generar las cadenas de la interfaz de usuario y vuelva a ejecutar la extracción + traducción.

## Añadir un nuevo Idioma {/* #adding-a-new-language */}

1. Añadir la configuración regional a `i18n.locales` y `localeConfigs` de Docusaurus en `documentation/docusaurus.config.ts`.
2. Añadir la misma configuración regional a `targetLocales` en `ai-i18n-tools.config.json` (raíz del repositorio).
3. Ejecute `pnpm i18n:generate-ui-languages` en la raíz, luego los comandos `pnpm i18n:extract` / traducir según sea necesario.
