# Scripts de teste {/* #test-scripts */}

O projeto inclui vários scripts de teste para ajudar no desenvolvimento e nos testes:

> [!NOTE]
> Auxiliares da raiz do repositório legado `pnpm` para depuração de atraso, teste de matriz SMTP e verificações de porta cron foram removidos. Use a interface do usuário do aplicativo (**Configurações → Monitoramento de backup**), APIs HTTP autenticadas e `curl` contra o serviço cron conforme documentado abaixo.

## Gerar dados de teste {/* #generate-test-data */}

```bash
pnpm generate-test-data --servers=N
```

Este script gera dados de backup de teste para vários servidores e backups.

O parâmetro `--servers=N` é **obrigatório** e especifica o número de servidores a serem gerados (1-30).

Use a opção `--upload` para enviar os dados gerados para o `/api/upload`

```bash
pnpm generate-test-data --servers=N --upload
pnpm generate-test-data --servers=N --upload --api-key=YOUR_UPLOAD_KEY
```

`--api-key` é necessário quando Configurações → Chaves de API está definido para exigir chaves. O script tenta novamente uma vez em caso de HTTP 429, para que uma execução de `--upload` grande permaneça dentro dos limites de taxa padrão.

**Exemplos:**

```bash
# Generate data for 5 servers
pnpm generate-test-data --servers=5

# Generate data for 1 server with upload mode
pnpm generate-test-data --upload --servers=1

# Generate data for all 30 servers
pnpm generate-test-data --servers=30
```

O script também cria três grupos de servidores e atribui cada servidor gerado a um deles:

- **Produção**: servidores de aplicação como `DB-PROD-01`, `WEB-PROD-01` e `API-PROD-01`
- **Infraestrutura**: servidores como `BK-DR-01`, `MON-PROD-01`, `LB-PROD-01` e `DNS-PROD-01`
- **Escritório**: `MAIL-PROD-01`, `CRM-PROD-01`, `DOC-PROD-01`, `HR-PROD-01` e `COMP-PROD-01`
- **Sem grupo**: `DEV-TEST-01` e `QA-TEST-01`

Um grupo é criado apenas quando pelo menos um servidor gerado pertence a ele. O modo de banco de dados direto remove os grupos existentes primeiro. Uma chave de API com escopo de grupo é desabilitada, correspondendo à exclusão de grupo no aplicativo.

O script atribui versões do duplicati **por servidor** (a mesma string de relatório é gravada em cada backup para aquele servidor):

- **70–80% atual**: usa a versão estável em cache mais recente de `configurations.duplicati_versions` quando disponível, caso contrário, um fallback fixo (`2.1.0.5_stable`).
- **Restante mais antigo**: uma versão estável estritamente anterior para que o selo do painel compare como desatualizado (amarelo).
- O modo de banco de dados direto limpa `configurations` primeiro, depois restaura ou semeia o cache de versão para que a comparação atual/desatualizado funcione imediatamente.
- Contagens pequenas nem sempre podem cair em 70–80%: `--servers=1` é 100% atual; `--servers=2` ou `3` mantém pelo menos um servidor mais antigo; `--servers=6` é 5 atual (83%). `--servers=12` (usado por `pnpm take-screenshots`) é **9 atual / 3 mais antigo**.
- Quando `pnpm take-screenshots` reduz posteriormente o conjunto de dados para três servidores, ele mantém o servidor atrasado protegido e **pelo menos um servidor de versão mais antiga**.

>[!CAUTION]
> Este script exclui todos os dados anteriores no banco de dados e os substitui por dados de teste.
> Faça backup do seu banco de dados antes de executar este script.

## Verificações de atraso e conectividade cron (desenvolvimento) {/* #overdue-checks-and-cron-connectivity-development */}

### Executar uma verificação de backup atrasado {/* #run-an-overdue-backup-check */}

Enquanto o aplicativo estiver em execução:

- **UI (recomendado):** abra **Configurações → Monitoramento de backup** e use **Testar backups atrasados**. Isso executa a mesma lógica que o trabalho agendado via `POST /api/notifications/check-overdue` autenticado.

### Integridade do serviço Cron {/* #cron-service-health */}

```bash
curl http://localhost:8667/health
curl http://localhost:8666/api/cron/health
```

### Simulando uma Data ou Hora específica {/* #simulating-a-specific-date-or-time */}

Não há uma CLI integrada para injetar uma hora “Atual” simulada. Para o algoritmo e ideias de teste manual, consulte o arquivo do repositório `dev/OVERDUE_DETECTION_ALGORITHM.md` e a implementação em `src/lib/overdue-backup-checker.ts`.

## Validar exportação CSV {/* #validate-csv-export */}

```bash
pnpm validate-csv-export
```

Este script valida a funcionalidade de exportação CSV. Ele:
- Testa a geração de exportação CSV
- Verifica o formato e a estrutura dos dados
- Verifica a integridade dos dados em Arquivos exportados

Útil para garantir que as exportações CSV funcionem corretamente antes dos lançamentos.

## Bloquear temporariamente o Servidor NTFY (para teste) {/* #temporarily-block-ntfy-server-for-testing */}

```bash
sudo ./scripts/temporary_ntfy.sh_block.sh
```

Este script bloqueia temporariamente o acesso à rede de saída para o Servidor NTFY (`ntfy.sh`) para testar o mecanismo de repetição de notificação. Ele:
- Resolve o Endereço IP do Servidor NTFY
- Adiciona uma regra de iptables para bloquear o tráfego de saída
- Bloqueia por 10 segundos (configurável)
- Remove automaticamente a regra de bloqueio ao sair
- Requer privilégios de root (sudo)

>[!CAUTION]
> Este script modifica as regras de iptables e requer privilégios de root. Use apenas para testar mecanismos de repetição de notificação.

## Teste de migração de banco de dados {/* #database-migration-testing */}

O projeto inclui scripts para testar migrações de banco de dados de Versões mais antigas para a Versão Atual. Esses scripts garantem que as migrações de banco de dados funcionem corretamente e preservem a integridade dos dados.

### Gerar dados de teste de migração {/* #generate-migration-test-data */}

```bash
./scripts/generate-migration-test-data.sh
```

Este script gera bancos de dados de teste para múltiplas Versões históricas da aplicação. Ele:

1. **Para e remove** qualquer contêiner Docker existente
2. **Para cada Versão** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21):
   - Remove Arquivos de banco de dados existentes
   - Cria um arquivo de tag de Versão
   - Inicia um contêiner Docker com a Versão específica
   - Aguarda o contêiner ficar pronto
   - Gera dados de teste usando `pnpm generate-test-data`
   - Tira uma captura de tela da interface com dados de teste
   - Para e remove o contêiner
   - Limpa os Arquivos WAL e salva o esquema do banco de dados
   - Copia o arquivo de banco de dados para `scripts/migration_test_data/`

**Requisitos:**
- O Docker deve estar instalado e configurado
- O Chromium (via Playwright) deve estar instalado
- Acesso root/sudo para operações do Docker
- O volume Docker `duplistatus_data` deve existir

**Saída:**
- Arquivos de banco de dados: `scripts/migration_test_data/backups_<VERSION>.db`
- Arquivos de esquema: `scripts/migration_test_data/backups_<VERSION>.schema`
- Capturas de tela: `scripts/migration_test_data/duplistatus_test_data_<VERSION>.png`

**Configuração:**
- Número de Servidores: Definido via variável `SERVERS` (Padrão: 3)
- Diretório de dados: `/var/lib/docker/volumes/duplistatus_data/_data`
- Porta: 9666 (Porta do contêiner Docker)

>[!CAUTION]
> Este script requer Docker e irá parar/remover contêineres existentes. Ele também requer acesso sudo para operações do Docker e acesso ao Sistema de arquivos. Execute `pnpm take-screenshots:install` primeiro para instalar o navegador Chromium do Playwright, caso ainda não o tenha feito.

>[!IMPORTANT]
> Este script deveria ser executado apenas uma vez, pois, em novas versões, o desenvolvedor pode copiar o arquivo de banco de dados e as capturas de tela diretamente para o diretório `scripts/migration_test_data/`. Durante o desenvolvimento, basta executar o script `./scripts/test-migrations.sh` para testar as migrações.

### Testar Migrações de Banco de Dados {/* #test-database-migrations */}

```bash
./scripts/test-migrations.sh
```

Este script testa as migrações de banco de dados de versões antigas para a versão atual (4.0). Ele:

1. **Para cada versão** (v0.4.0, v0.5.0, v0.6.1, 0.7.27, 0.8.21):
   - Cria uma cópia temporária do banco de dados de teste
   - Executa o processo de migração usando `test-migration.ts`
   - Valida a estrutura do banco de dados migrado
   - Verifica se as tabelas e colunas necessárias existem
   - Verifica se a versão do banco de dados é 4.0
   - Limpa os arquivos temporários

**Requisitos:**
- Os bancos de dados de teste devem existir em `scripts/migration_test_data/`
- Gerados executando `generate-migration-test-data.sh` primeiro

**Saída:**
- Resultados de teste codificados por cores (verde para sucesso, vermelho para falha)
- Resumo das versões aprovadas e com falha
- Mensagens de erro detalhadas para migrações com falha
- Código de saída 0 se todos os testes passarem, 1 se algum falhar

**O que ele valida:**
- A versão do banco de dados é 4.0 após a migração
- Todas as tabelas necessárias existem: `servers`, `backups`, `configurations`, `users`, `sessions`, `audit_log`, `db_version`
- As colunas necessárias existem em cada tabela
- A estrutura do banco de dados está correta

**Exemplo de saída:**

```
==========================================
Database Migration Test Suite
==========================================

Testing migrations from old versions to version 4.0
Test data directory: /path/to/migration_test_data
Temporary directory: /path/to/migration_test_data/.tmp

----------------------------------------
Testing version: v0.4.0
----------------------------------------
  Copying database file to temporary location...
  Running migration test...
✅ Version v0.4.0: Migration test PASSED

==========================================
Test Summary
==========================================

✅ Passed versions (5):
  ✓ v0.4.0
  ✓ v0.5.0
  ✓ v0.6.1
  ✓ 0.7.27
  ✓ 0.8.21

All migration tests passed!
```

**Uso:**

```bash
# Run all migration tests
./scripts/test-migrations.sh

# Check exit code
echo $?  # 0 = all passed, 1 = some failed
```

>[!NOTE]
> Este script usa o script de teste de migração TypeScript (`test-migration.ts`) internamente. O script de teste valida a estrutura do banco de dados após a migração e garante a integridade dos dados.

## SMTP e e-mail (desenvolvimento) {/* #smtp-and-email-development */}

Configurar SMTP em **Configurações → E-mail** e usar os fluxos de teste de e-mail e notificação no aplicativo. Os scripts auxiliares anteriores `pnpm set-smtp-test-config` e `pnpm test-smtp-connections` foram removidos do repositório.

## Testar Script de Entrypoint do Docker {/* #test-docker-entrypoint-script */}

```bash
pnpm test-entrypoint
```

Este script fornece um wrapper de teste para `docker-entrypoint.sh` no desenvolvimento local. Ele configura o ambiente para testar a funcionalidade de log do entrypoint e garante que os logs sejam gravados em `data/logs/` para que o aplicativo possa acessá-los.

**O que ele faz:**

1. **Sempre cria uma nova versão**: Executa automaticamente `pnpm build-local` para criar uma nova compilação antes de testar (não há necessidade de compilar manualmente primeiro)
2. **Compila o serviço cron**: Garante que o serviço cron seja compilado (`dist/cron-service.cjs`)
3. **Configura a estrutura semelhante ao Docker**: Cria os links simbólicos e a estrutura de diretórios necessários para imitar o ambiente Docker
4. **Executa o script de entrypoint**: Executa `docker-entrypoint.sh` com as variáveis de ambiente adequadas
5. **Limpa**: Remove automaticamente os arquivos temporários ao sair

**Uso:**

```bash
# Run the test (builds fresh version automatically)
pnpm test-entrypoint
```

**Variáveis de ambiente:**
- `PORT=8666` - Porta para o servidor Next.js (corresponde a `start-local`)
- `CRON_PORT=8667` - Porta para o serviço cron
- `VERSION` - Definido automaticamente para o formato `test-YYYYMMDD-HHMMSS`

**Saída:**
- Os logs são gravados em `data/logs/application.log` (acessíveis pela aplicação)
- A saída do console mostra a execução do script de ponto de entrada
- Pressione Ctrl+C para parar e Testar o descarregamento de log

**Requisitos:**
- O script deve ser executado a partir do diretório raiz do repositório (o pnpm lida com isso automaticamente)
- O script lida automaticamente com todos os pré-requisitos (build, serviço cron, etc.)

**Casos de uso:**
- Testar alterações no script de ponto de entrada localmente antes da implantação no Docker
- Verificar a rotação de logs e a funcionalidade de registro
- Testar o desligamento gracioso e o tratamento de sinais
- Depurar o comportamento do script de ponto de entrada em um ambiente local

## Validação do Resumo diário {/* #daily-summary-validation */}

```bash
pnpm validate-daily-summary
```

Executa verificações determinísticas para o agendamento do Resumo diário (incluindo horário de verão), agregação de snapshots (apenas as Tarefas de Backup mais recentes), limpeza de configurações de notificação obsoletas, linhas órfãs de backup/servidor, higienização de Markdown, alinhamento de colunas de tabelas em texto simples, reivindicações de registro de entrega e migração do esquema 4.1 → 4.2 com Modelos personalizados. Não envia E-mail ou NTFY.
