# Gerenciamento de Versão {/* #release-management */}

## Versionamento (Versionamento Semântico) {/* #versioning-semantic-versioning */}

O projeto segue o Versionamento Semântico (SemVer) com o formato `MAJOR.MINOR.PATCH`:

- **MAJOR** (versão principal) (x.0.0): Quando você faz alterações incompatíveis na API
- **MINOR** (versão secundária) (0.x.0): Quando você adiciona funcionalidades de maneira compatível com versões anteriores
- **PATCH** (versão de correção) (0.0.x): Quando você faz correções de bugs compatíveis com versões anteriores

## Lista de Verificação de Pré-lançamento {/* #pre-release-checklist */}

Antes de lançar uma nova versão, certifique-se de ter concluído o seguinte:

- [ ] Todos os arquivos foram confirmados (committed) e enviados (pushed) para a ramificação `vMAJOR.MINOR.x`.
- [ ] O número da versão foi atualizado em `package.json` (use `scripts/update-version.sh` para sincronizá-lo entre os arquivos).
- [ ] Todos os testes foram aprovados (no modo de desenvolvimento, local, docker e podman). 
- [ ] Inicie um contêiner Docker com `pnpm docker:up` e execute `scripts/compare-versions.sh` para verificar a consistência da versão entre o ambiente de desenvolvimento e o contêiner Docker (requer que o contêiner Docker esteja em execução). Este script compara as versões do SQLite apenas pela versão principal (por exemplo, 3.45.1 vs 3.51.1 são consideradas compatíveis) e compara as versões do Node, npm e duplistatus exatamente.
- [ ] A documentação está atualizada, atualize as capturas de tela (use `pnpm take-screenshots`)
- [ ] As notas de lançamento foram preparadas em `documentation/docs/release-notes/VERSION.md`.
- [ ] Execute `pnpm release:github:dry` para Atualizar `README.md`, `README_dockerhub.md` e `RELEASE_NOTES_github_VERSION.md` a partir de `documentation/docs/intro.md`. Confirme `README.md` se houver alterações, então execute a simulação (dry-run) novamente até que a árvore de trabalho permaneça limpa.

## Visão geral do processo de lançamento {/* #release-process-overview */}

O processo de lançamento recomendado usa **GitHub Pull Requests and Releases** (veja abaixo). Isso proporciona melhor visibilidade, recursos de revisão e aciona automaticamente as compilações de imagem Docker. O método de linha de comando está disponível como uma alternativa.

## Método 1: GitHub Pull Request and Release (Recomendado) {/* #method-1-github-pull-request-and-release-recommended */}

Este é o método preferencial, pois oferece melhor rastreabilidade e aciona automaticamente as compilações do Docker.

### Passo 1: Criar Pull Request {/* #step-1-create-pull-request */}

1. Navegue até o [repositório duplistatus](https://github.com/wsj-br/duplistatus) no GitHub.
2. Clique na guia **"Pull requests"**.
3. Clique em **"New pull request."**
4. Defina a **base branch** como `master` e a **compare branch** como `vMAJOR.MINOR.x`.
5. Revise a Visualizar das alterações para garantir que tudo esteja correto.
6. Clique em **"Create pull request."**
7. Adicionar um Título descritivo (por exemplo, "Release v1.2.0") e uma Descrição resumindo as alterações.
8. Clique em **"Create pull request"** novamente.

### Passo 2: Mesclar o Pull Request {/* #step-2-merge-the-pull-request */}

Após revisar o pull request:

1. Se não houver conflitos, clique no botão verde **"Merge pull request"**.
2. Escolha sua estratégia de mesclagem (normalmente "Create a merge commit").
3. Confirme a mesclagem.

### Passo 3: Criar GitHub Release {/* #step-3-create-github-release */}

Assim que a mesclagem for concluída, crie um GitHub release:

1. Navegue até o [duplistatus repository](https://github.com/wsj-br/duplistatus) no GitHub.
2. Vá para a seção **"Releases"** (ou clique em "Releases" na barra lateral direita).
3. Clique em **"Draft a new release."**
4. No campo **"Choose a tag"**, digite o seu novo Número de Versão no formato `vMAJOR.MINOR.PATCH` (por exemplo, `v1.2.0`). Isso criará uma nova tag.
5. Selecione `master` como o branch de Destino.
6. Adicione um **Título** de release (por exemplo, "Release v1.2.0").
7. Adicione uma **Descrição** documentando as mudanças nesta Versão. Você pode:
   - Copiar o conteúdo de `RELEASE_NOTES_github_VERSION.md` (gerado pelo `scripts/generate-readme-from-intro.sh`)
   - Ou referenciar as notas de release de `documentation/docs/release-notes/` (mas observe que links de tipo Relativo não funcionarão nos releases do GitHub)
8. Clique em **"Publish release."**

**O que acontece automaticamente:**
- Uma nova tag Git é criada
- O workflow "Build and Publish Docker Image" é acionado
- Imagens Docker são criadas para as arquiteturas AMD64 e ARM64
- As imagens são enviadas para:
  - Docker Hub: `wsjbr/duplistatus:VERSION` e `wsjbr/duplistatus:latest` (se este for o release mais recente)
  - GitHub Container Registry: `ghcr.io/wsj-br/duplistatus:VERSION` e `ghcr.io/wsj-br/duplistatus:latest` (se este for o release mais recente)

## Método 2: Linha de Comando (Alternativo) {/* #method-2-command-line-alternative */}

A partir do commit que deve ser lançado (normalmente `master`, já enviado), com uma árvore de trabalho limpa e `documentation/docs/release-notes/VERSION.md` no lugar:

```bash
pnpm release:github:dry   # regenerate README.md and GitHub notes; stop if tracked files changed
pnpm release:github       # refresh GitHub notes only, tag vVERSION at HEAD, publish the release, and deploy the docs
```

`pnpm release:github:dry` executa `scripts/generate-readme-from-intro.sh`. Isso reescreve `README.md` e o `RELEASE_NOTES_github_VERSION.md` ignorado pelo git (links absolutos para o corpo do release do GitHub). Se arquivos rastreados mudarem, o dry-run para para que você possa confirmá-los — geralmente o selo de Versão em `README.md` — e executar o dry-run novamente.

`pnpm release:github` não reescreve `README.md`. Ele atualiza apenas o arquivo de notas ignorado pelo git, marca `vVERSION` no HEAD e publica o release. A publicação inicia o workflow de imagem Docker. O script então executa `pnpm run deploy` em `documentation/` para iniciar o workflow de Ações do GitHub **Deploy documentation**, que compila o site Docusaurus e o publica no GitHub Pages. Se a tag `vVERSION` ou aquele release do GitHub já existirem, o script os exclui e recria a tag no HEAD Atual. Passe `--verify-clean=false` para pular as verificações de árvore limpa.

As etapas abaixo são as mesmas operações executadas manualmente.

### Step 1: Atualizar Branch Master Local {/* #step-1-update-local-master-branch */}

Certifique-se de que seu branch local `master` esteja atualizado:

```bash
# Checkout the master branch
git checkout master

# Pull the latest changes from the remote repository
git pull origin master
```

### Step 2: Mesclar Branch de Desenvolvimento {/* #step-2-merge-development-branch */}

Mescle o branch `vMAJOR.MINOR.x` no `master`:

```bash
# Merge the vMAJOR.MINOR.x branch into master
git merge vMAJOR.MINOR.x
```

Se houver **conflitos de mesclagem**, resolva-os manualmente:
1. Editar os arquivos com conflito
2. Preparar os arquivos resolvidos: `git add <file>`
3. Concluir a mesclagem: `git commit`

### Step 3: Marcar o Release {/* #step-3-tag-the-release */}

Crie uma tag anotada para a nova Versão:

```bash
# Create an annotated tag for the new version
git tag -a vMAJOR.MINOR.PATCH -m "Release vMAJOR.MINOR.PATCH - Brief description"
```

A flag `-a` cria uma tag anotada (recomendado para releases), e a flag `-m` adiciona uma mensagem.

### Step 4: Enviar para o GitHub {/* #step-4-push-to-github */}

Envie tanto o branch `master` atualizado quanto a nova tag:

```bash
# Push the updated master branch
git push origin master

# Push the new tag
git push origin vMAJOR.MINOR.PATCH
```

Alternativamente, envie Todos os tags de uma vez: `git push --tags`

### Passo 5: Criar Release no GitHub {/* #step-5-create-github-release */}

Após enviar a tag, crie uma release no GitHub (consulte o Método 1, Passo 3) para acionar o fluxo de trabalho de build do Docker.

## Build Manual da Imagem Docker {/* #manual-docker-image-build */}

Para acionar manualmente o fluxo de trabalho de build da imagem Docker sem criar uma release:

1. Navegue até o repositório [duplistatus](https://github.com/wsj-br/duplistatus) no GitHub.
2. Clique na aba **"Ações"**.
3. Selecione o fluxo de trabalho **"Build and Publish Docker Image"**.
4. Clique em **"Run workflow"**.
5. Selecione a branch a partir da qual deseja realizar o build (normalmente `master`).
6. Clique em **"Run workflow"** novamente.

**Nota:** Builds manuais não marcarão automaticamente as imagens como `latest` a menos que o fluxo de trabalho determine que esta é a versão mais recente.

## Lançamento da Documentação {/* #releasing-documentation */}

A documentação está hospedada no [GitHub Pages](https://wsj-br.github.io/duplistatus/). O `pnpm release:github` a implanta após a publicação da release no GitHub. Para atualizar o site entre os lançamentos da aplicação, siga estes passos:

### Pré-requisitos {/* #prerequisites */}

1. Autentique a CLI do GitHub (`gh auth login`) para que ela possa iniciar fluxos de trabalho.
2. Nas **Configurações → Pages** do repositório, defina a **Source** como **GitHub Actions** (não Deploy from a branch).

### Implantar Documentação {/* #deploy-documentation */}

1. Navegue até o diretório `documentation`:

```bash
cd documentation
```

2. Certifique-se de que todas as alterações na documentação foram confirmadas e enviadas para `master`.

3. Compile e implante a documentação:

```bash
pnpm run deploy
```

Este comando irá:
- Iniciar o fluxo de trabalho **Deploy documentation** no `master`
- Compilar o site Docusaurus no Node 24
- Publicá-lo no GitHub Pages em [https://wsj-br.github.io/duplistatus/](https://wsj-br.github.io/duplistatus/)

### Quando implantar a documentação {/* #when-to-deploy-documentation */}

Implante as atualizações da documentação:
- Após mesclar alterações na documentação para `master`
- Ao lançar uma nova Versão (se a documentação tiver sido atualizada)
- Após melhorias significativas na documentação

**Nota:** A implantação da documentação é independente dos lançamentos da aplicação. Você pode implantar a documentação várias vezes entre os lançamentos da aplicação.

### Preparando Notas de Lançamento para o GitHub {/* #preparing-release-notes-for-github */}

O script `generate-readme-from-intro.sh` gera automaticamente notas de versão do GitHub quando executado. Ele lê as notas de versão de `documentation/docs/release-notes/VERSION.md` (onde a VERSION é extraída de `package.json`) e cria `RELEASE_NOTES_github_VERSION.md` na raiz do projeto.

**Exemplo:**

```bash
# This will generate README.md, README_dockerhub.md, and RELEASE_NOTES_github_VERSION.md
./scripts/generate-readme-from-intro.sh
```

O arquivo de notas de lançamento gerado pode ser copiado e colado diretamente na descrição de lançamento do GitHub. Todos os links e imagens funcionarão corretamente no contexto de lançamento do GitHub.

**Nota:** O arquivo gerado é temporário e pode ser excluído após a criação da versão do GitHub. É recomendado adicionar `RELEASE_NOTES_github_*.md` ao `.gitignore` se você não quiser confirmar esses arquivos.

### Atualizar README.md {/* #update-readmemd */}

Se você fez alterações em `documentation/docs/intro.md`, gere novamente o `README.md` do repositório. Antes de uma versão do GitHub, `pnpm release:github:dry` executa o mesmo script e também reescreve `RELEASE_NOTES_github_VERSION.md`:

```bash
./scripts/generate-readme-from-intro.sh
# or, as the release preflight:
pnpm release:github:dry
```

Este script:
- Extrai a versão de `package.json`
- Gera `README.md` a partir de `documentation/docs/intro.md` (converte advertências do Docusaurus para alertas no estilo GitHub, converte links e imagens)
- Cria `README_dockerhub.md` para o Docker Hub (com formatação compatível com o Docker Hub)
- Gera `RELEASE_NOTES_github_VERSION.md` a partir de `documentation/docs/release-notes/VERSION.md` (converte links e imagens para URLs absolutas)
- Atualiza o sumário usando `doctoc`

Confirme e envie o `README.md` atualizado junto com sua versão.
