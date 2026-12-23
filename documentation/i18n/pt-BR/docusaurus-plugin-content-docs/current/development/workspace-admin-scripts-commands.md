# Scripts e Comandos de Admin do Workspace {/* #workspace-admin-scripts--commands */}

## Limpar Banco de Dados {/* #clean-database */}

```bash
./scripts/clean-db.sh
```

Limpa o banco de dados removendo todos os dados, preservando o esquema e a estrutura do banco de dados.

>[!CAUTION]
> Use com cautela, pois isso excluirá todos os dados existentes.

## Limpar artefatos de build e dependências {/* #clean-build-artefacts-and-dependencies */}

```bash
scripts/clean-workspace.sh
```

Remove todos os artefatos de build, o diretório node_modules e outros arquivos gerados para garantir um estado limpo. Isso é útil quando você precisa realizar uma instalação nova ou resolver problemas de dependência. O comando excluirá:
- diretório `node_modules/`
- diretório de build `.next/`
- diretório `dist/`
- diretório `out/`
- diretório `.turbo/`
- `pnpm-lock.yaml`
- `data/*.json` (arquivos de Backup JSON de desenvolvimento)
- `public/documentation`
- `documentation/.docusaurus`, `.cache`, `.cache-*`, `build`, `node_modules`, `pnpm-lock.yaml`
- diretório `.genkit/`
- arquivos `*.tsbuildinfo`
- cache do pnpm store (via `pnpm store prune`)
- Cache de build do Docker e limpeza do Sistema (imagens, redes, volumes)

## Limpar Docker Compose e ambiente Docker {/* #clean-docker-compose-and-docker-environment */}

```bash
scripts/clean-docker.sh
```

Realiza uma limpeza completa do Docker, o que é útil para:
- Liberar espaço em disco
- Remover artefatos do Docker antigos/não utilizados
- Limpar após sessões de desenvolvimento ou teste
- Manter um ambiente Docker limpo

## Atualizar os pacotes para a Versão mais recente {/* #update-the-packages-to-the-latest-version */}

Você pode atualizar os pacotes manualmente usando:

```bash
ncu --upgrade
pnpm update
```

Ou use o script automatizado (prefira `source` para que o **nvm** seja aplicado ao seu shell Atual; para **CI** ou execuções não interativas, use `CI=1` ou `UPGRADE_ALLOW_EXEC=1`):

```bash
source ./scripts/upgrade-dependencies.sh
```

O script `upgrade-dependencies.sh` automatiza todo o processo de atualização de dependências. Ele é agnóstico ao projeto: o gerenciador de pacotes, os pacotes do workspace e o comando de Verificar de cada pacote são detectados automaticamente (portanto, os pacotes raiz e `documentation/` são ambos atualizados, sem caminhos codificados). Ele:
- Obtém a configuração da ferramenta via `upgrade-tools.sh` (nvm / Node LTS, `pnpm` global, `npm-check-updates`, `doctoc`)
- Realiza atualizações **build-safe** para cada pacote: `npm-check-updates` resolve as versões mais recentes, então a instalação e `typecheck`/`lint` são executados a partir da raiz do workspace. Atualizações que falham na verificação são divididas editando `package.json` (não `pnpm add`, que o pnpm rejeita na raiz do workspace). Gates de peer integrados fixam `eslint` e `typescript` Quando `eslint-plugin-react` / `typescript-eslint` ainda não permitem a versão major mais recente.
- Atualiza o arquivo de bloqueio do pnpm do workspace e instala as dependências
- Atualiza o banco de dados browserslist
- Verifica vulnerabilidades (`pnpm audit`) e aplica correções que não quebram a compatibilidade (`pnpm audit --fix`)
- Executa `pnpm check:domutils-compat` quando esse script está presente e imprime se o wrapper temporário `packages/domutils-compat` pode ser removido
- **Prioriza a segurança**: se uma dependência direta vulnerável só puder ser corrigida por uma atualização que quebra o build, a versão segura é aplicada forçadamente e os Erros de build são relatados para que o código possa ser atualizado para compatibilidade
- Imprime um resumo (pacotes atualizados vs. pacotes que quebram o build que foram Ignorado, vulnerabilidades corrigidas/restantes e um caminho de snapshot do manifesto para reversão manual)
- Copia `package.json` e arquivos de bloqueio com `/usr/bin/cp` para que um Alias `cp` interativo (por exemplo, `cp -i`) não solicite a substituição desses Arquivos

Este script fornece um fluxo de trabalho completo para manter as dependências atualizadas e seguras.

## Verificar pacotes não utilizados {/* #check-for-unused-packages */}

```bash
pnpm depcheck
```

## Atualizar informações de Versão {/* #update-version-information */}

```bash
./scripts/update-version.sh
```

Este script atualiza automaticamente as informações de Versão em vários Arquivos para mantê-los sincronizados. Ele:
- Extrai a versão de `package.json`
- Atualiza o arquivo `.env` com a variável `VERSION` (cria o arquivo caso ele não exista)
- Atualiza o `Dockerfile` com a variável `VERSION` (se ele existir)
- Atualiza o campo de `documentation/package.json` Versão (se existir)
- Atualiza apenas se a versão tiver mudado
- Fornece feedback sobre cada operação

## Publicar um release no GitHub {/* #publish-a-github-release */}

```bash
pnpm release:github:dry
pnpm release:github
```

`pnpm release:github:dry` reescreve `README.md` e `RELEASE_NOTES_github_<version>.md` ignorados pelo git, e para se arquivos rastreados mudarem para que você possa confirmá-los primeiro. `pnpm release:github` atualiza apenas esse arquivo de notas, marca `v<package.json version>` no HEAD, publica o release do GitHub e implanta o site Docusaurus. Veja [Release Management](./release-management.md).

## Script de pré-verificações {/* #pre-checks-script */}

```bash
./scripts/pre-checks.sh
```

Este script executa pré-verificações antes de iniciar o servidor de desenvolvimento, compilar ou iniciar o servidor de produção. Ele:
- Garante que o arquivo `.duplistatus.key` exista (via `ensure-key-file.sh`)
- Atualiza as informações de Versão (via `update-version.sh`)

Este script é chamado automaticamente por `pnpm dev`, `pnpm build` e `pnpm start-local`.

## Garantir que o arquivo de chave exista {/* #ensure-key-file-exists */}

```bash
./scripts/ensure-key-file.sh
```

Este script garante que o arquivo `.duplistatus.key` exista no diretório `data`. Ele:
- Cria o diretório `data` caso ele não exista
- Gera um novo arquivo de chave aleatória de 32 bytes se estiver ausente
- Define as permissões do arquivo como 0400 (Leitura apenas para o proprietário)
- Corrige as permissões se estiverem incorretas

O arquivo de chave é usado para operações criptográficas na aplicação.

## Recuperação de conta Admin {/* #admin-account-recovery */}

```bash
./admin-recovery <username> <new-password>
```

Este script permite a recuperação de contas de Admin caso estejam bloqueadas ou a senha tenha sido esquecida. Ele:
- Redefine a senha do usuário especificado
- Desbloqueia a conta caso ela esteja bloqueada
- Redefine o contador de tentativas de login com falha
- Limpa a flag "Deve alterar a senha"
- Valida se a Senha atende aos requisitos de segurança
- Registra a ação no Log de auditoria

**Exemplo:**

```bash
./admin-recovery admin NewPassword123
```

>[!CAUTION]
> Este script modifica o banco de dados diretamente. Use apenas quando necessário para a recuperação de conta.

## Copiar imagens {/* #copy-images */}

```bash
./scripts/copy-images.sh
```

Copia arquivos de imagem de `documentation/static/img` para seus locais apropriados na aplicação:
- Copia `favicon.ico` para `src/app/`
- Copia `duplistatus_logo.png` para `public/images/`
- Copia `duplistatus_banner.png` para `public/images/`

Útil para manter as imagens da aplicação sincronizadas com as imagens da documentação.

## Alternar ferramentas ai-i18n-tools locais ou npm {/* #switch-local-or-npm-ai-i18n-tools */}

```bash
./scripts/link-ai-i18n-tools.sh --local
./scripts/link-ai-i18n-tools.sh --remote
pnpm i18n:tools --local
pnpm i18n:tools --remote
```

Aponta este repositório para um checkout irmão [ai-i18n-tools](https://github.com/wsj-br/ai-i18n-tools) ou de volta para o pacote npm Publicado, e então imprime a Versão resolvida. `--local` grava `link:../ai-i18n-tools` (substitua o caminho com `--path` ou `AI_I18N_TOOLS_PATH`) para que `pnpm i18n:*` e `ai-i18n-tools/runtime` usem essa árvore. O servidor de desenvolvimento do Next.js segue esse checkout enquanto o link estiver presente; reinicie o `pnpm dev` após alternar. `--remote` instala a versão npm mais recente como `^x.y.z`. Não faça commit do especificador `link:`.

## Comparar versões entre o ambiente de desenvolvimento e o Docker {/* #compare-versions-between-development-and-docker */}

```bash
./scripts/compare-versions.sh
```

Este script compara as versões entre seu ambiente de desenvolvimento e um contêiner Docker em execução. Ele:
- Compara as versões do SQLite apenas pela versão principal (por exemplo, 3.45.1 e 3.51.1 são consideradas compatíveis, exibidas como "✅ (major)")
- Compara as versões do Node, npm e duplistatus exatamente (devem corresponder exatamente)
- Exibe uma tabela formatada mostrando Todos as comparações de Versão
- Fornece um resumo com resultados codificados por cores (✅ para correspondências, ❌ para divergências)
- Encerra com o código 0 se todas as versões corresponderem, 1 se houver divergências

**Requisitos:**
- O contêiner Docker chamado `duplistatus` deve estar em execução
- O script lê as informações de versão dos logs do contêiner Docker

**Exemplo de saída:**

```
┌─────────────────────────┬──────────────────────────────┬──────────────────────────────┬──────────────┐
│ Component               │ Development                  │ Docker                       │   Match      │
├─────────────────────────┼──────────────────────────────┼──────────────────────────────┼──────────────┤
│ SQLite                  │ 3.45.1                       │ 3.51.1                       │ ✅ (major)   │
│ Node                    │ 24.12.0                      │ 24.12.0                      │ ✅           │
│ npm                     │ 10.9.2                       │ 10.9.2                       │ ✅           │
│ Duplistatus             │ 1.2.1                        │ 1.2.1                        │ ✅           │
└─────────────────────────┴──────────────────────────────┴──────────────────────────────┴──────────────┘
```

**Nota:** As versões do SQLite são comparadas apenas pela versão principal, pois diferentes versões de patch dentro da mesma versão principal são geralmente compatíveis. O script indicará se as versões do SQLite correspondem no nível principal, mas diferem nas versões de patch.

## Visualizar as configurações no banco de dados {/* #viewing-the-configurations-in-the-database */}

```bash
sqlite3 data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

```bash
sqlite3 /var/lib/docker/volumes/duplistatus_data/_data/backups.db "SELECT key, value FROM configurations;" | awk -F'|' '
  {print "\n" $1 ": "; 
   if(index($2,"{")>0) {print $2 |"jq -C ."; close("jq -C .")} 
   else {print $2;}}' | less -R
```

## Exibir Backup Configurações {/* #show-backup-settings */}

```bash
./scripts/show-backup-settings.sh [database_path]
```

Exibe o conteúdo do valor `backup_settings` na tabela de configurações em uma tabela formatada. Útil para depurar configurações de notificação. Caminho Padrão do banco de dados: `data/backups.db`.
