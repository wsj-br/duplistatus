# Fluxo de trabalho de manutenção de tradução {/* #translation-maintenance-workflow */}

Para comandos gerais de documentação (build, deploy, capturas de tela, geração de README), consulte [Ferramentas de Documentação](documentation-tools.md).

## Visão geral {/* #overview */}

A documentação usa o i18n do Docusaurus com o inglês como localidade Padrão. A documentação de origem reside em `docs/`; as traduções são escritas em `i18n/{locale}/`. Localidades suportadas: en-GB (padrão), fr, de, es, pt-BR, hi, zh-Hans.

A **tradução por IA** para a interface do aplicativo, markdown/JSON do Docusaurus, ativos SVG e **Modelos de notificação padrão** é gerenciada pelo [**ai-i18n-tools**](https://www.npmjs.com/package/ai-i18n-tools) a partir da **raiz do repositório**, configurado em `ai-i18n-tools.config.json` (não dentro de `documentation/`). Defina `OPENROUTER_API_KEY` ao executar comandos de tradução.

Para testar um checkout não publicado na mesma máquina (`../ai-i18n-tools` Padrão), alterne a dependência com `pnpm i18n:tools --local` ou `./scripts/link-ai-i18n-tools.sh --local`. Isso vincula tanto a CLI (`pnpm i18n:*`) quanto a importação `ai-i18n-tools/runtime`. O servidor de desenvolvimento do Next.js segue esse checkout irmão automaticamente; reinicie o `pnpm dev` após a alternância. Recompile o pacote de ferramentas após alterações no código-fonte (`pnpm build` nesse checkout). Restaure o pacote npm mais recente com `--remote`. Não confirme o especificador `link:`.

## Quando a documentação em inglês muda {/* #when-english-documentation-changes */}

1. **Editar origem** em `documentation/docs/` (apenas em inglês). O texto da página de destino é `documentation/src/landing/landing.html`.
2. **Strings da interface do Docusaurus** (rótulos de tema, barra de navegação, etc.): se necessário, execute `pnpm write-translations` em `documentation/` para que o `i18n/en/*.json` capture novas chaves.
3. **IDs de cabeçalho**: `pnpm write-heading-ids` (de `documentation/`).
4. **Traduzir** a partir da **raiz do repositório** (ou use os atalhos abaixo a partir de `documentation/`):
   - `pnpm i18n:extract` — Atualizar `src/locales/strings.json` a partir de `t('…')` no aplicativo Next.js.
   - `pnpm i18n:translate:docs` — traduzir markdown, JSON do shell do Docusaurus e o HTML de destino para `documentation/i18n/` e `documentation/src/landing/i18n/` conforme a configuração.
   - `pnpm i18n:translate:svg` — traduzir SVGs em `documentation/static/img` conforme configurado.
   - `pnpm i18n:translate:json` — traduzir modelos de notificação padrão em `src/locales/templates/` a partir de `en-GB.json`.
   - Ou execute tudo: `pnpm i18n:translate`.
5. **Build**: `cd documentation && pnpm build` (todas as localidades).

De dentro de `documentation/`, os mesmos fluxos são conectados como `pnpm translate` → raiz `i18n:translate`, além de `pnpm translate:docs`, `translate:ui`, `translate:svg`, `translate:status`, `i18n:extract`, `i18n:sync`.

## Plurais na interface {/* #ui-plurals */}

Plurais cardinais no aplicativo Next.js usam **ai-i18n-tools**, não chaves `_one` / `_other` escritas manualmente.

Escreva uma string de origem em inglês (geralmente o plural) e passe um **literal de objeto simples** com `plurals: true` e um `count` numérico:

```tsx
t("{{count}} backups selected", { plurals: true, count: selectedBackups.size })
```

Regras:

- Não use cercas `item(s)` ou pares `count === 1 ? t('…') : t('…')`.
- Contagens **numéricas** independentes precisam de chamadas `t()` separadas — um eixo plural não pode flexionar dois números (por exemplo, 1 com Falha e 2 com Falha). Concatene os fragmentos:

```tsx
`${t("Tested {{count}} connections:", { plurals: true, count: total })} ` +
  `${t("{{count}} successful,", { plurals: true, count: successCount })} ` +
  `${t("{{count}} failed", { plurals: true, count: failureCount })}`
```

- Interpolações não numéricas (nomes, rótulos, etc.) funcionam bem na mesma string plural que `{{count}}`.
- `pnpm i18n:extract` marca a linha do catálogo `"plural": true`. `pnpm i18n:translate:ui` preenche formulários CLDR e grava `src/locales/en-GB.json` (apenas chaves plurais).
- `src/i18n.ts` e `src/lib/i18n-server.ts` carregam esse arquivo como `sourcePluralFlatBundle` para que o singular/plural em inglês seja resolvido em tempo de execução.

## Modelos de notificação padrão {/* #default-notification-templates */}

Configurações → Modelos → **Redefinir** carrega os padrões de `src/locales/templates/{locale}.json` (vinculado em `src/lib/default-notification-templates.ts`). Os modelos armazenados residem na chave de configuração `notification_templates`. Ao carregar, `getNotificationTemplates()` em `src/lib/db-utils.ts` substitui um modelo armazenado apenas quando seu texto ainda corresponde a um padrão anterior em `src/lib/previous-defaults.ts`. Modelos personalizados são mantidos.

Quando você altera um modelo padrão, registre os padrões **atuais** primeiro e, em seguida, edite a fonte em inglês:

1. Copie os corpos das **mensagens** de Sucesso, Aviso/Erro e atrasado de cada arquivo em `src/locales/templates/` para `previousTemplatesMessages`. Adicione um objeto por localidade no topo dessa matriz. Use o rótulo `version` `{package.json version}-{locale}`, por exemplo `1.6.0-en-GB`, e mantenha a mesma ordem de localidade das entradas `1.5.0-*` existentes: `en-GB`, `de`, `es`, `fr`, `pt-BR`, `hi`, `zh-Hans`. Copie as strings exatamente, incluindo a nova linha final. O nome do campo armazenado é `sucess`.
2. Copie a **mensagem** de Resumo diário atual de cada arquivo de localidade para `previousDailySummaryEmailMessages`. Se o **assunto** padrão do Resumo diário também mudar, copie os assuntos atuais para `previousDailySummaryEmailTitles`.
3. Edite apenas **`src/locales/templates/en-GB.json`** (fonte em inglês).
4. Execute **`pnpm i18n:translate:json`** (ou **`pnpm i18n:translate`**) a partir da raiz do repositório.
5. Revise os diffs — espaços reservados como `{backup_name}`, `{server_group}` e `{problem_table}` devem permanecer inalterados; `priority` e `tags` são Ignorado por `keyPolicy` em `ai-i18n-tools.config.json`.
6. Execute **`pnpm i18n:status`** para ver a cobertura do bloco JSON.

A atualização de usos correspondentes utiliza o texto armazenado, não o rótulo de Versão:

- Sucesso, Aviso/Erro e atrasado são comparados apenas pela **mensagem**. Uma correspondência substitui todo o modelo, incluindo o Título, pelo padrão atual para o Idioma do modelo salvo.
- O Resumo diário é comparado primeiro pela **mensagem**. Uma correspondência substitui todo o modelo de Resumo diário. Se apenas o assunto armazenado corresponder a um Título padrão anterior, apenas o assunto será substituído.

Inclua todas as localidades. Um padrão alemão armazenado é atualizado apenas quando esse corpo em alemão está listado em `previous-defaults.ts`.

Consulte o [guia JSON do ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/guide/json.html) para sinalizadores (`--locale`, `--force`, etc.).

## HTML da página inicial {/* #landing-page-html */}

O corpo da página inicial da documentação é um único arquivo HTML em inglês, não componentes de seção em React.

1. Editar **`documentation/src/landing/landing.html`** (e `documentation/src/landing/landing.css` para o layout). Mantenha os IDs de hash `features`, `dashboard`, `workflow`, `security` e `install`.
2. Executar **`pnpm i18n:translate:docs`** a partir da raiz do repositório (ou `pnpm translate:docs` a partir de `documentation/`).
3. As cópias geradas são gravadas em **`documentation/src/landing/i18n/{locale}/landing.html`**. Não edite esses arquivos manualmente.

`translate-docs` usa o pipeline de [páginas HTML](https://wsj-br.github.io/ai-i18n-tools/guide/documents/html-pages.html): o texto visível e `alt` / `title` / `aria-label` são traduzidos; `<pre>` e `<code>` permanecem em inglês. Os rótulos da barra de navegação e o título da página permanecem no `Translate` do Docusaurus (`homepage.nav.*`, `homepage.meta.*`).

Não adicione marcadores `data-i18n` a este arquivo e não o liste em `ui.sourceRoots`. O mesmo arquivo HTML não deve estar presente tanto no pipeline de documentos quanto no pipeline de strings da interface.

## Glossário {/* #glossary */}

- **Terminologia da interface** para documentação vem de cada catálogo `ui[]` com `uiGlossary` ativado (o padrão). O catálogo do aplicativo Next.js é `src/locales/strings.json` (produzido por `pnpm i18n:extract`). Não defina `glossary.uiGlossary`; essa chave é rejeitada.
- **Substituições** residem em `documentation/glossary-user.csv` (`glossary.userGlossary` na configuração). Consulte a documentação do glossário [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools/blob/main/docs/GETTING_STARTED.md) para o formato da coluna.
- Gerar um modelo CSV: `pnpm i18n:glossary-generate` (raiz).

## Cache {/* #cache */}

O cache de tradução para ai-i18n-tools fica em `.translation-cache/` na raiz do repositório (`cacheDir` em `ai-i18n-tools.config.json`). Ele é ignorado pelo git. Use `pnpm i18n:status` e as flags de cache da CLI `--force` conforme a documentação do [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) quando precisar de uma atualização completa.

## IDs de cabeçalho e âncoras {/* #heading-ids-and-anchors */}

Use IDs explícitos para que os links permaneçam estáveis entre os idiomas. Prefira a sintaxe de comentário MDX (`pnpm write-heading-ids` usa `--syntax mdx-comment`):

```markdown
## This is a heading {/* #this-is-a-heading */}
```

Coloque IDs em `h2` e abaixo. O `write-heading-ids` do Docusaurus ignora `h1` (o título da página/barra lateral). `documentation/docusaurus.config.ts` também remove comentários de ID de cabeçalho de títulos inferidos, porque a extração de metadados do Docusaurus ainda remove apenas o `{#id}` clássico.

```bash
cd documentation
pnpm write-heading-ids
```

## Listas de ignorados {/* #ignore-lists */}

Use `.translate-ignore` na raiz do repositório (mesma ideia que `.gitignore`) para caminhos que o tradutor de documentos deve ignorar, caso adicione um para o seu fluxo de trabalho.

## JSON do tema Docusaurus {/* #docusaurus-theme-json */}

`pnpm write-translations` extrai strings da interface do Docusaurus para `documentation/i18n/en/`. A etapa `translate-docs` do **ai-i18n-tools** (com `markdownOutput.style: "docusaurus"`) preenche o JSON traduzido sob cada idioma ao lado do markdown, conforme `ai-i18n-tools.config.json`.

## Solução de problemas {/* #troubleshooting */}

- `OPENROUTER_API_KEY` **Não definido** — exporte-o ou adicione a `.env.local` na raiz do repositório.
- **Modelo / qualidade** — ajuste `openrouter.translationModels` e opções relacionadas em `ai-i18n-tools.config.json`.
- **Glossário** — edite `documentation/glossary-user.csv` ou gere novamente as strings da interface e execute a extração + tradução novamente.

## Adicionar um novo idioma {/* #adding-a-new-language */}

1. Adicionar o idioma ao `i18n.locales` e `localeConfigs` do Docusaurus em `documentation/docusaurus.config.ts`.
2. Adicionar o mesmo idioma a `targetLocales` em `ai-i18n-tools.config.json` (raiz do repositório).
3. Executar `pnpm i18n:generate-ui-languages` na raiz e, em seguida, os comandos `pnpm i18n:extract` / tradução conforme necessário.
