# Comandos mais usados {/* #most-used-commands */}

## Executar no modo de desenvolvimento {/* #run-in-dev-mode */}

```bash
pnpm dev
```

Isso inicia o aplicativo Next.js (Porta 8666) e o serviço cron (Porta 8667). CTRL-C interrompe ambos. Use `pnpm dev:next` ou `pnpm cron:dev` para executar cada processo individualmente.

- **Armazenamento de arquivos JSON**: Todos os dados de backup recebidos são armazenados como arquivos JSON no diretório `data`. Esses arquivos são nomeados usando o Timestamp de Quando foram recebidos, no formato `YYYY-MM-DDTHH-mm-ss-sssZ.json` (Hora UTC). Esse recurso está Ativado apenas no modo de desenvolvimento e ajuda na depuração, preservando os dados brutos recebidos do duplicati.

- **Logs detalhados**: O aplicativo registra Logs do aplicativo mais detalhados sobre operações de banco de dados e solicitações de API quando executado no modo de desenvolvimento.

- **Atualização de Versão**: O Servidor de desenvolvimento atualiza automaticamente as informações de Versão antes de iniciar, garantindo que a Versão mais recente seja exibida no aplicativo.

- **Exclusão de Backup**: Na Página de detalhes do Servidor:, um botão Excluir aparece na tabela de backups, permitindo que você exclua backups individuais. Esse recurso é especialmente útil para Testar e depurar a funcionalidade de Backups atrasados.

## Iniciar o servidor de produção (no ambiente de desenvolvimento) {/* #start-the-production-server-in-development-environment */}

Primeiro, compile o aplicativo para produção local:

```bash
pnpm build-local
```

Em seguida, inicie o servidor de produção:

```bash
pnpm start-local
```

## Iniciar uma stack Docker (Docker Compose) {/* #start-a-docker-stack-docker-compose */}

```bash
pnpm docker:up
```

Ou manualmente:

```bash
docker compose up --build -d
```

## Parar uma stack Docker (Docker Compose) {/* #stop-a-docker-stack-docker-compose */}

```bash
pnpm docker:down
```

Ou manualmente:

```bash
docker compose down
```

## Limpar ambiente Docker {/* #clean-docker-environment */}

```bash
pnpm docker:clean
```

Ou manualmente:

```bash
./scripts/clean-docker.sh
```

Este script realiza uma limpeza completa do Docker, o que é útil para:
- Liberar espaço em disco
- Remover artefatos do Docker antigos/não utilizados
- Limpar após sessões de desenvolvimento ou Teste
- Manter um ambiente Docker limpo

## Criar uma imagem de desenvolvimento (para Testar localmente ou com Podman) {/* #create-a-development-image-to-test-locally-or-with-podman */}

```bash
export $(grep -v '^#' .env | xargs) && docker build . -t wsj-br/duplistatus:devel-$VERSION
```
