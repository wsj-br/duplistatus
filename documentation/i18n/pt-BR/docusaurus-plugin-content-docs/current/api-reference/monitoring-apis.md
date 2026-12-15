# Monitoramento e Integridade {/* #monitoring--health */}

## Verificação de integridade - `/api/health` {/* #health-check---apihealth */}
- **Endpoint**: `/api/health`
- **Método**: GET
- **Descrição**: Verificação de liveness simples para a aplicação e conexão SQLite. O `HEALTHCHECK` do Docker e o loop de espera do entrypoint usam esta URL em localhost.
- **Resposta** (íntegro):

  ```json
  {
    "status": "healthy",
    "database": "connected",
    "basicConnection": true,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": true,
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Resposta** (degradado):

  ```json
  {
    "status": "degraded",
    "database": "unavailable",
    "basicConnection": false,
    "initializationStatus": "complete",
    "initializationComplete": true,
    "connectionHealth": false,
    "connectionHealthError": "Database connection test failed",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Resposta de erro** (503):

  ```json
  {
    "status": "unhealthy",
    "error": "Database connection failed",
    "message": "Connection timeout",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Notas**:
  - Retorna 200 quando a inicialização é concluída e `SELECT 1` é bem-sucedida
  - Retorna 503 quando a inicialização ou a verificação de conexão falha
  - Não lista nomes de tabelas nem executa consultas do painel
  - Nunca requer uma chave de API
  - Quando qualquer Lista de permissão de IP está Ativado, o IP do cliente deve ser loopback ou estar listado na lista CIDR de Admin ou externa (`403` `IP_NOT_ALLOWED` caso contrário)
  - Clientes que não são loopback possuem limite de taxa (`429` `PROBE_RATE_LIMITED`, 30/minuto e 120/hora). Loopback (`127.0.0.1`, `::1`) Nunca é limitado

## Sonda de conectividade - `/api/ping` {/* #connectivity-probe---apiping */}
- **Endpoint**: `/api/ping`
- **Método**: GET
- **Descrição**: Pequena resposta `{ "ok": true }` usada pela verificação de conectividade do painel (a cada 30 segundos).
- **Resposta**:

  ```json
  {
    "ok": true
  }
  ```

- **Notas**:
  - Nunca requer uma chave de API ou um cookie de sessão
  - Mesma união de lista de permissão e regras de loopback que `/api/health`
  - Clientes que não são loopback possuem limite de taxa (`429` `PROBE_RATE_LIMITED`, 60/minuto e 600/hora)
