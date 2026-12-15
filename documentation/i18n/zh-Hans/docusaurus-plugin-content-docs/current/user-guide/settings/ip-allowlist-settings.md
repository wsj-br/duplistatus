# IP 白名单 {/* #ip-allowlist */}

管理员可以限制谁能访问管理界面和外部数据 API。这两个列表是独立的。默认情况下，两者均为关闭状态。

![IP 白名单](../../assets/screen-settings-ip-allowlist.png)

应用程序会从 `scripts/peer-ip.cjs` 设置的内部标头中读取 TCP 对端地址。客户端无法伪造该标头。**检测到的 IP** 显示了 TCP **对端 IP** 以及用于访问决策的 **允许列表 IP**（除非应用了受信任代理标头，否则两者匹配）。

被拒绝的请求将返回 HTTP 403（API 路径上为 `IP_NOT_ALLOWED`）。这些请求不会写入审计日志。应用程序标准输出会发出限速的 `console.warn` 行（例如 `docker logs`）——每个客户端 IP 和界面（管理、外部或探测）每分钟最多一条日志，每小时最多十条——因此扫描程序无法淹没日志。

## 受信任代理 {/* #trusted-proxies */}

仅当 duplistatus 只能通过 **覆盖** `X-Forwarded-For` / `X-Real-IP`（而非追加）的反向代理访问时，才启用 **信任反向代理标头**。使用 **添加** 添加每个代理 CIDR（或粘贴以逗号或换行符分隔的列表）。条目将显示为可移除的标签。当 TCP 对端不在该列表中时，转发的标头将被忽略。

## 管理界面 {/* #admin-interface */}

启用后，页面、登录、CSRF 和会话 API 仅接受列出的 CIDR。使用 **添加** 添加条目；当您的 **允许列表 IP** 在列表中时，它会被标记为 **当前 IP**。**127.0.0.1** 和 **::1** 默认包含在内且无法移除。**添加当前 IP** 和 **最近的管理登录 IP**（来自审计日志）提供快速建议。除非您的当前 IP 已包含在内（或者您正从回环地址连接），否则无法启用此列表。可以通过以下方式恢复锁定：

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

或者通过将您的 CIDR 添加到 `ADMIN_IP_ALLOWLIST`。完整的恢复步骤（重新创建 Docker，然后修复设置并移除覆盖配置）位于 [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist) 中。

## 外部 API {/* #external-apis */}

启用后，`/api/upload`、`/api/summary` 和 `/api/lastbackup*` 仅接受列出的 CIDR。

`/api/health` 和 `/api/ping` 不仅在外部列表中（仪表板 ping 来自管理 UI IP）。当启用 **任一** 白名单时，这些探测器接受回环地址（`127.0.0.1`、`::1`）以及来自 **管理或外部** 列表的 CIDR。未列出的 IP 将收到 HTTP 403。当两个列表都关闭时，探测器保持公开状态。

非回环探测请求也会被限速（HTTP 429，`PROBE_RATE_LIMITED`）：`/api/ping` 每分钟 60 次，每小时 600 次；`/api/health` 每分钟 30 次，每小时 120 次。容器内的 Docker 检查会访问 localhost 且永远不会被限速。应用级限制无法阻止大流量连接洪水；请在反向代理上进行处理。

当不需要 API 密钥时，请使用此列表进行保护。像管理列表一样将 CIDR 添加为标签。**127.0.0.1** 和 **::1** 默认包含在内且无法移除。来自审计日志的 **最近的上传源 IP** 将作为快速添加建议提供。

如果同时需要此白名单和 API 密钥，则请求必须通过 **两者**。

## 环境变量覆盖 {/* #environment-overrides */}

| 变量 | 用途 |
|----------|---------|
| `IP_TRUSTED_PROXIES` | 以逗号分隔的受信任代理 CIDR（也暗示信任代理） |
| `ADMIN_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `ADMIN_IP_ALLOWLIST` | 以逗号分隔的 CIDR |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `EXTERNAL_API_IP_ALLOWLIST` | 以逗号分隔的 CIDR |

环境变量会覆盖数据库设置，因此即使无法使用 UI，也可以恢复被锁定的状态。
