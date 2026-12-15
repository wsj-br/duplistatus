# Lista de permissão de IP {/* #ip-allowlist */}

Administradores podem restringir quem acessa a Interface de administração e as APIs de dados externas. As duas listas são independentes. Ambas estão Desativado por Padrão.

![Lista de permissão de IP](../../assets/screen-settings-ip-allowlist.png)

O aplicativo lê o endereço de par TCP de um cabeçalho interno definido por `scripts/peer-ip.cjs`. Um cliente não pode falsificar esse cabeçalho. **IP detectado** mostra o **IP do par** TCP e o **IP da lista de permissões** usado para decisões de acesso (eles correspondem, a menos que cabeçalhos de proxy confiáveis sejam aplicados).

Solicitações negadas retornam HTTP 403 (`IP_NOT_ALLOWED` em caminhos de API). Elas não são gravadas no Log de auditoria. Uma linha `console.warn` com limite de taxa é emitida para a saída padrão do aplicativo (por exemplo, `docker logs`) — no máximo um log por IP de cliente e superfície (admin, externo ou probe) por minuto, e dez por hora — para que scanners não possam inundar os logs.

## Proxies confiáveis {/* #trusted-proxies */}

Ativar **Confiar em cabeçalhos de proxy reverso** apenas quando duplistatus não estiver acessível, exceto através de um proxy reverso que **sobrescreve** `X-Forwarded-For` / `X-Real-IP` (não anexe). Adicione cada CIDR de proxy com **Adicionar** (ou cole uma lista separada por vírgulas ou novas linhas). As entradas aparecem como chips removíveis. Quando o par TCP não está nessa lista, os cabeçalhos encaminhados são ignorados.

## Interface de administração {/* #admin-interface */}

Quando Habilitado, páginas, login, CSRF e APIs de sessão aceitam apenas CIDRs listados. Adicione entradas com **Adicionar**; seu **IP da lista de permissões** atual é marcado como **IP atual** quando está na lista. **127.0.0.1** e **::1** são incluídos por Padrão e não podem ser removidos. **Adicionar IP atual** e **IPs de login administrativo recentes** (do Log de auditoria) oferecem sugestões rápidas. Você não pode ativar esta lista a menos que seu IP atual já esteja incluído (ou você esteja se conectando via loopback). Um bloqueio pode ser recuperado com:

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

ou adicionando seu CIDR a `ADMIN_IP_ALLOWLIST`. As etapas completas de recuperação (recriar o Docker, corrigir as Configurações e remover a substituição) estão em [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist).

## APIs externas {/* #external-apis */}

Quando Habilitado, `/api/upload`, `/api/summary` e `/api/lastbackup*` aceitam apenas CIDRs listados.

`/api/health` e `/api/ping` não estão na lista externa sozinhos (o ping do painel vem do IP da interface de administração). Quando **qualquer uma** das listas de permissão está ativada, essas sondas aceitam loopback (`127.0.0.1`, `::1`) e CIDRs da lista **admin ou externa**. IPs não listados recebem HTTP 403. Quando ambas as listas estão Desativado, as sondas permanecem públicas.

Solicitações de sonda que não são de loopback também têm limite de taxa (HTTP 429, `PROBE_RATE_LIMITED`): `/api/ping` 60/minuto e 600/hora; `/api/health` 30/minuto e 120/hora. Verificações do Docker dentro do contêiner atingem localhost e nunca são limitadas. Os limites no nível do aplicativo não impedem uma inundação de conexão volumétrica; coloque isso no proxy reverso.

Esta lista é a proteção a ser usada quando Chaves de API não são necessárias. Adicione CIDRs como chips, assim como na lista de admin. **127.0.0.1** e **::1** são incluídos por Padrão e não podem ser removidos. **IPs de origem de upload recentes** do Log de auditoria são oferecidos como sugestões de adição rápida.

Se esta lista de permissão e Chaves de API forem necessárias, uma solicitação deve passar por **ambas**.

## Substituições de ambiente {/* #environment-overrides */}

| Variável | Propósito |
|----------|---------|
| `IP_TRUSTED_PROXIES` | CIDRs de proxy confiáveis separados por vírgula (também implica trust-proxy) |
| `ADMIN_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `ADMIN_IP_ALLOWLIST` | CIDRs separados por vírgula |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `EXTERNAL_API_IP_ALLOWLIST` | CIDRs separados por vírgula |

Os valores de ambiente substituem o banco de dados, portanto, um bloqueio é recuperável sem a UI.
