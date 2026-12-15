# 安全配置 {/* #security-configuration */}

在生产环境中保护 **duplistatus** 是分层进行的，每一层都是可选的。此处描述的每个功能默认均为关闭状态，因此全新安装后，除非您选择启用，否则它将保持原样工作。共有三个独立的层级：

- **API 密钥** — 用于外部上传和读取 API 的作用域密钥；通常是家庭实验室最简单的第一步
- **IP 白名单** — 对管理界面、外部 API 或两者同时进行的 CIDR 限制
- **HTTPS 反向代理** — 加密流量，并将端口 `9666` 保持在公共互联网之外

## 推荐顺序 {/* #recommended-order */}

1. 将端口 `9666` 保持在公共互联网之外：将应用程序绑定到 localhost 或私有网络。
2. 创建 [API 密钥](#api-keys) 并启用 **要求外部 API 使用 API 密钥**。这无需反向代理即可工作，是最简单的第一步。
3. 通过 [带有 HTTPS 的反向代理](#https-with-a-reverse-proxy) 提供 **duplistatus** 服务。
4. 如果您打算使用白名单，请将代理的连接地址添加到 **受信任代理**（或 `IP_TRUSTED_PROXIES`）。
5. 可选地启用管理和外部 [IP 白名单](#ip-allowlist)，使用 **检测到的 IP** 和最近的 IP 建议，以避免阻止您自己的访问。

## 使用 API 密钥和 IP 白名单限制访问 {/* #restrict-access-with-api-keys-and-ip-allowlists */}

这两个设置功能限制了谁可以访问仪表板和外部数据 API。它们是独立的：当两者都启用时，请求必须通过 **两者** 的检查。

### API 密钥 {/* #api-keys */}

[API 密钥](../user-guide/settings/api-keys-settings.md) 是最简单的保护添加方式，特别是在家庭实验室中。为 duplicati 上传和 Homepage 小部件创建作用域密钥，然后要求使用它们 — 无需反向代理或 CIDR 规划。

| 作用域 | 端点 |
|-------|-----------|
| 上传 | `POST /api/upload` |
| 读取 | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

在开启 **要求外部 API 使用 API 密钥** **之前**，至少创建一个上传密钥和一个读取密钥。否则，一旦开关启用，duplicati 上传和 Homepage 小部件将停止工作。

duplicati 无法在其请求中包含自定义标头，因此您必须通过将 `?api_key=…` 添加到报告 URL 来提供其 API 密钥。请注意，使用查询字符串会在反向代理访问日志中暴露 API 密钥。对于支持自定义标头的其他客户端，建议改用 `X-Api-Key` 标头或 `Authorization: Bearer` 标头以增加安全性。

即使在密钥为可选时，同一设置页面上的上传大小限制和每 IP 速率限制也适用。API 密钥仅保护外部数据 API；它们不限制管理界面，管理界面由登录保护，并可选择由管理 IP 白名单保护。

### IP 白名单 {/* #ip-allowlist */}

[IP 白名单](../user-guide/settings/ip-allowlist-settings.md) 提供两个独立的 CIDR 列表，默认均为关闭：

- **管理界面** — 页面、登录、CSRF 和会话 API
- **外部 API** — `/api/upload`, `/api/summary`, 和 `/api/lastbackup*`
- **健康和 ping** — 当两个列表都关闭时，`/api/health` 和 `/api/ping` 保持公开。当任一列表开启时，它们接受回环地址以及来自管理 **或** 外部列表的 CIDR，且非回环客户端会受到速率限制。应用级限制无法阻止大流量连接泛洪；如果实例面向互联网，请在反向代理上添加 `limit_req` / Caddy `rate_limit`。

在启用任一列表之前，请检查 **设置 → IP 白名单** 上的 **检测到的 IP**，并将 **对端 IP** 与 **允许列表 IP** 进行比较。使用 **添加当前 IP** 或最近的 IP 建议，以免将自己锁定在外。恢复步骤位于 [被 IP 白名单锁定](../user-guide/troubleshooting.md#locked-out-by-ip-allowlist) 中。

如果 **duplistatus** 位于反向代理之后，请先配置 **受信任代理**（请参阅下方的 [IP 白名单的受信任代理](#trusted-proxies-for-ip-allowlists)）。否则，白名单决策将针对代理的地址而非客户端的地址进行。

## 使用反向代理配置 HTTPS {/* #https-with-a-reverse-proxy */}

对于生产环境部署，请在反向代理后通过 HTTPS 提供 **duplistatus** 服务。以下示例涵盖了两种常用的方案。

### 方案 1：Nginx 配合 Certbot (Let's Encrypt) {/* #option-1-nginx-with-certbot-lets-encrypt */}

[Nginx](https://nginx.org/) 是一款广泛使用的 Web 服务器，可用作反向代理，而 [Certbot](https://certbot.eff.org/) 则用于从 Let's Encrypt 获取免费的 TLS 证书。

**先决条件：**

- 一个域名，其 DNS A (或 AAAA) 记录指向您的服务器
- 系统中已安装 Nginx
- 针对您的操作系统安装了 Certbot

**第 1 步：安装 Nginx 和 Certbot**

在 Ubuntu/Debian 上：

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

**第 2 步：创建 Nginx 配置**

创建 `/etc/nginx/sites-available/duplistatus`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Nginx defaults to 1 MB. Keep this at or above database restore (200 MB)
    # and the upload limit on Settings → API Keys (5 MB by default).
    client_max_body_size 256m;

    location / {
        proxy_pass http://localhost:9666;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

此示例会**覆盖** `X-Forwarded-For` 和 `X-Real-IP` 中的 `$remote_addr`。请勿使用 `$proxy_add_x_forwarded_for`：它会追加到客户端发送的任何内容之后，从而在允许列表所依赖的标头中留下受客户端控制的值。

**第 3 步：启用站点并获取证书**

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/duplistatus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Obtain the TLS certificate
sudo certbot --nginx -d your-domain.com
```

Certbot 会将 TLS 设置添加到您的 Nginx 配置中，并将 HTTP 重定向到 HTTPS。它还会安装一个续期计时器，您可以通过以下命令进行验证：

```bash
sudo certbot renew --dry-run
```

**文档：**

- [Nginx 文档](https://nginx.org/en/docs/)
- [Certbot 文档](https://certbot.eff.org/instructions)
- [Let's Encrypt 文档](https://letsencrypt.org/docs/)

### 方案 2：Caddy {/* #option-2-caddy */}

[Caddy](https://caddyserver.com/) 是一款现代 Web 服务器，可以自动获取并续期 TLS 证书，从而省去了大部分证书管理工作。

**先决条件：**

- 一个域名，其 DNS A (或 AAAA) 记录指向您的服务器
- 系统中已安装 Caddy

**第 1 步：安装 Caddy**

请按照适用于您操作系统的[官方安装指南](https://caddyserver.com/docs/install)进行操作。

**第 2 步：创建 Caddyfile**

软件包安装程序会读取 `/etc/caddy/Caddyfile`。请将其内容设置为：

```caddy
your-domain.com {
    reverse_proxy localhost:9666
}
```

Caddy 的 `reverse_proxy` 指令会自动为您设置客户端 IP 标头。在使用 IP 白名单时，您仍需在 **受信任代理** 下列出代理的连接地址（请参阅[下方](#trusted-proxies-for-ip-allowlists)）。

**第 3 步：启动或重载 Caddy**

如果您通过软件包安装了 Caddy，请通过托管服务应用配置：

```bash
sudo systemctl reload caddy
```

若要手动运行 Caddy（例如从当前目录中的 Caddyfile 运行），请先停止托管服务以释放 80 和 443 端口，然后运行：

```bash
sudo caddy run --config Caddyfile
```

Caddy 会在首次提供站点服务时获取证书，并在过期前自动续订。

**文档：**

- [Caddy 文档](https://caddyserver.com/docs/)
- [Caddy 反向代理指南](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

### 用于 IP 白名单的受信任代理 {/* #trusted-proxies-for-ip-allowlists */}

将 **duplistatus** 绑定到 localhost 或私有网络，以便反向代理成为唯一的公共监听程序。端口 `9666` 绝不应能从互联网直接访问。

启用 [IP 白名单](../user-guide/settings/ip-allowlist-settings.md) 后，请在 **受信任代理** 下列出代理（或设置 `IP_TRUSTED_PROXIES`）。应用程序仅在连接地址为受信任代理时才会遵循 `X-Forwarded-For` 和 `X-Real-IP`；否则将忽略它们。

- 配置代理以 **覆盖** 这些标头，使其包含连接客户端的地址，如上方的 Nginx 示例所示。请勿追加。
- 当代理在主机上运行且 **duplistatus** 在容器中运行时，**对端 IP** 通常是 Docker 网桥网关（例如 `172.17.0.1`）。将该地址或 CIDR 放入 **受信任代理**，并将真实的客户端 CIDR 放入管理或外部允许列表 IP。
- 在启用白名单之前，请打开 **设置 → IP 白名单** 并检查 **检测到的 IP**：**对端 IP** 应为代理（或网桥网关），而 **允许列表 IP** 应为客户端。如果允许列表 IP 仍显示为代理，则说明受信任代理配置尚不正确。

### 启用 HTTPS 后 {/* #after-enabling-https */}

:::info[重要]
更新您的 duplicati 服务器配置以使用 HTTPS URL：

```bash
--send-http-json-urls=https://your-domain.com/api/upload
```

如果需要 API 密钥，请追加 `?api_key=YOUR_UPLOAD_KEY`。在早于 2.0.9.106 的 duplicati 版本上，请同时使用 `--send-http-url=https://your-domain.com/api/upload` 和 `--send-http-result-output-format=Json`。请参阅 [duplicati 服务器配置](duplicati-server-configuration.md)。
:::

:::tip

- 在整个示例中，请将 `your-domain.com` 替换为您自己的域名。
- 在申请证书之前，请确认该域名的 DNS A（或 AAAA）记录已解析到您的服务器。
- 两种选项都会自动续订证书：Certbot 通过其 systemd 定时器，Caddy 通过其内置的证书管理器。
- 将主机防火墙限制为 443 端口，并保持 `80` 和 `9666` 对外关闭。
:::
