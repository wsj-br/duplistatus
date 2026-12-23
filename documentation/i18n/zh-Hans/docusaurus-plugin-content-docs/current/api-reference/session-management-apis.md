# 会话管理 {/* #session-management */}

## 创建会话 - `/api/session` {/* #create-session---apisession */}
- **端点**: `/api/session`
- **方法**: POST
- **描述**: 创建一个未经身份验证的会话。请使用 [登录流程](authentication-security.md#session-management) 来验证用户。
- **响应**:

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **错误响应**:
  - `500`: 创建会话失败
- **备注**:
  - 设置旧版仅 HTTP 的 `session` Cookie，最大时长为 90 天
  - 不授予对需要已登录用户权限的端点的访问权

## 验证会话 - `/api/session` {/* #validate-session---apisession */}
- **端点**: `/api/session`
- **方法**: GET
- **描述**: 验证现有会话。它不会检查用户是否已登录；请使用 `GET /api/auth/me` 进行该操作。
- **响应** (有效):

  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```

- **响应** (无效):

  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```

- **错误响应**:
  - `401`: 无会话 Cookie 或会话 ID
  - `500`: 验证会话失败
- **说明**:
  - 检查会话 Cookie 是否存在且有效
  - 若有效则返回会话 ID

## 删除会话 - `/api/session` {/* #delete-session---apisession */}
- **端点**: `/api/session`
- **方法**: DELETE
- **描述**: 使当前会话失效。对于正常的账户注销，请使用 [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout)。
- **响应**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **错误响应**:
  - `500`: 删除会话失败
- **备注**:
  - 清除服务器和客户端上的会话
  - 清除旧版 `session` Cookie

## 获取 CSRF 令牌 - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **端点**: `/api/csrf`
- **方法**: GET
- **描述**: 获取当前会话的 CSRF 令牌。如果不存在会话 Cookie，此端点将创建一个登录前会话。
- **响应**:

  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **错误响应**:
  - `500`: 生成 CSRF 令牌失败
- **备注**:
  - 不需要已登录用户
  - 该令牌绑定到当前会话。登录创建新会话后，请请求另一个令牌。
  - 响应会设置 `sessionId`；刷新 Cookie 不会延长现有会话的服务器端过期时间。
