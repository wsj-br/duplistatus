# Gerenciamento de Sessão {/* #session-management */}

## Criar Sessão - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Método**: POST
- **Descrição**: Cria uma sessão não autenticada. Use [o fluxo de login](authentication-security.md#session-management) para autenticar um Usuário.
- **Resposta**:

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Respostas de Erro**:
  - `500`: Falha ao criar sessão
- **Notas**:
  - Define o cookie legado HTTP-only `session` com uma Idade máxima de 90 dias
  - Não concede acesso a endpoints que exigem um usuário conectado

## Validar Sessão - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Método**: GET
- **Descrição**: Valida uma sessão existente. Ele não faz Verificar se um usuário está conectado; use `GET /api/auth/me` para isso.
- **Resposta** (válida):

  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```

- **Resposta** (inválida):

  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```

- **Respostas de Erro**:
  - `401`: Nenhum cookie de sessão ou ID de sessão
  - `500`: Falha ao validar sessão
- **Notas**:
  - Verifica se o cookie de sessão existe e é válido
  - Retorna o ID da sessão se for válido

## Excluir Sessão - `/api/session` {/* #delete-session---apisession */}
- **Endpoint**: `/api/session`
- **Método**: DELETE
- **Descrição**: Invalida a sessão Atual. Para logout de conta normal, use [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout).
- **Resposta**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Respostas de Erro**:
  - `500`: Falha ao excluir sessão
- **Notas**:
  - Limpa a sessão do Servidor e do cliente
  - Limpa o cookie legado `session`

## Obter Token CSRF - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Método**: GET
- **Descrição**: Obtém um token CSRF para a sessão Atual. Se nenhum cookie de sessão estiver presente, este endpoint cria uma sessão pré-login.
- **Resposta**:

  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Respostas de Erro**:
  - `500`: Falha ao gerar token CSRF
- **Notas**:
  - Não requer um usuário conectado
  - O token está vinculado à sessão Atual. Solicite outro após o login criar uma nova sessão.
  - A resposta define `sessionId`; atualizar o cookie não estende a expiração do lado do Servidor de uma sessão existente.
