# Variáveis de ambiente {/* #environment-variables */}

O aplicativo oferece suporte às seguintes variáveis de ambiente para configuração:

| Variável                  | Descrição                                                                                 | Padrão                    |
|---------------------------|---------------------------------------------------------------------------------------------|:---------------------------|
| `PORT`                    | Porta para o aplicativo web principal                                                           | `9666`                     |
| `CRON_PORT`               | Porta para o serviço cron (agendamento). Se Não definido, usa `PORT + 1`                                      | `9667`                     |
| `CRON_BIND_HOST`          | Endereço no qual o serviço cron escuta. Loopback é o Padrão, portanto a API de controle não é exposta.          | `127.0.0.1`                |
| `CRON_SERVICE_SECRET`     | Segredo compartilhado necessário para alterar rotas do serviço cron quando o serviço não está vinculado ao loopback. O proxy do Next.js o encaminha como `X-Cron-Service-Secret`. | não definido (obrigatório se não for loopback) |
| `NODE_ENV`                | Ambiente do Node.js (`development` ou `production`)                                         | `production`               |
| `NEXT_TELEMETRY_DISABLED` | Desativar telemetria do Next.js (definido em todos os scripts do Next.js e no Docker)                        | `1`                        |
| `TZ`                      | Fuso horário para o aplicativo                                                                | `Europe/London`            |
| `PWD_ENFORCE`             | Defina como `false` para desativar os requisitos de complexidade de Senha (maiúsculas, minúsculas, números). | Aplicado (validação completa) |
| `PWD_MIN_LEN`             | Comprimento mínimo da Senha em caracteres (sempre aplicado)                                    | `8`                        |
| `IP_TRUSTED_PROXIES`      | CIDRs separados por vírgula de proxies reversos autorizados a definir `X-Forwarded-For`                   | não definido                      |
| `ADMIN_IP_ALLOWLIST_ENABLED` | Substituir o sinalizador de Ativar da Lista de permissão de IP do Admin (`true` / `false`)                           | não definido (usar Configurações)       |
| `ADMIN_IP_ALLOWLIST`      | CIDRs separados por vírgula para a Interface de administração                                               | não definido                      |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | Substituir o sinalizador de Ativar da lista de permissão da API externa (`true` / `false`)                | não definido (usar Configurações)       |
| `EXTERNAL_API_IP_ALLOWLIST` | CIDRs separados por vírgula para `/api/upload`, `/api/summary` e `/api/lastbackup*`           | não definido                      |
| `DUPLISTATUS_PUBLIC_URL`    | URL base pública da interface web do duplistatus (sem barra final). Quando definido, substitui Configurações → Resumo diário **URL do painel público** e os e-mails de Resumo diário incluem `{duplistatus_link}`. Quando não definido, a configuração Salvo é usada; se ela também estiver vazia, nenhum link de painel será adicionado. | não definido                      |

`NEXT_TELEMETRY_DISABLED=1` é definido pela imagem Docker e por `pnpm build`, `pnpm build-local`, `pnpm start`, `pnpm start-local` e `pnpm dev`, portanto, o Next.js não Coletar telemetria anônima de CLI. Ao usar um novo ambiente de desenvolvimento ou compilar a partir do código-fonte, também persista a opção de exclusão na configuração do seu Usuário, execute `npx next telemetry disable`.
