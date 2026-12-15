# Umgebungsvariablen {/* #environment-variables */}

Die Anwendung unterstützt die folgenden Umgebungsvariablen zur Konfiguration:

| Variable                  | Beschreibung                                                                                 | Standard                    |
|---------------------------|---------------------------------------------------------------------------------------------|:---------------------------|
| `PORT`                    | Port für die Haupt-Webanwendung                                                           | `9666`                     |
| `CRON_PORT`               | Port für den Cron-Dienst (Zeitplanung). Wenn Nicht festgelegt, verwendet er `PORT + 1`                                      | `9667`                     |
| `CRON_BIND_HOST`          | Adresse, auf der der Cron-Dienst lauscht. Loopback ist der Standard, damit die Steuerungs-API nicht exponiert wird.          | `127.0.0.1`                |
| `CRON_SERVICE_SECRET`     | Gemeinsames Geheimnis, das für die Änderung von Cron-Dienst-Routen erforderlich ist, wenn der Dienst nicht an Loopback gebunden ist. Der Next.js-Proxy leitet es als `X-Cron-Service-Secret` weiter. | Nicht festgelegt (erforderlich, wenn nicht Loopback) |
| `NODE_ENV`                | Node.js-Umgebung (`development` oder `production`)                                         | `production`               |
| `NEXT_TELEMETRY_DISABLED` | Next.js-Telemetrie deaktivieren (auf allen Next.js-Skripten und in Docker gesetzt)                        | `1`                        |
| `TZ`                      | Zeitzone für die Anwendung                                                                | `Europe/London`            |
| `PWD_ENFORCE`             | Auf `false` setzen, um Passwort-Komplexitätsanforderungen (Großbuchstaben, Kleinbuchstaben, Zahlen) zu deaktivieren. | Erzwingen (vollständige Validierung) |
| `PWD_MIN_LEN`             | Minimale Passwortlänge in Zeichen (immer erzwungen)                                    | `8`                        |
| `IP_TRUSTED_PROXIES`      | Kommagetrennte CIDRs von Reverse Proxys, die `X-Forwarded-For` setzen dürfen                   | Nicht festgelegt                      |
| `ADMIN_IP_ALLOWLIST_ENABLED` | Überschreibt das Aktivierungs-Flag für die IP-Zulassungsliste des Admin (`true` / `false`)                           | Nicht festgelegt (Einstellungen verwenden)       |
| `ADMIN_IP_ALLOWLIST`      | Kommagetrennte CIDRs für die Admin-Oberfläche                                               | Nicht festgelegt                      |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | Überschreibt das Aktivierungs-Flag für die externe API-Zulassungsliste (`true` / `false`)                | Nicht festgelegt (Einstellungen verwenden)       |
| `EXTERNAL_API_IP_ALLOWLIST` | Kommagetrennte CIDRs für `/api/upload`, `/api/summary` und `/api/lastbackup*`           | Nicht festgelegt                      |
| `DUPLISTATUS_PUBLIC_URL`    | Öffentliche Basis-URL der duplistatus-Web-UI (kein nachgestellter Schrägstrich). Wenn gesetzt, überschreibt dies Einstellungen → Tägliche Zusammenfassung **Öffentliche Dashboard-URL** und E-Mails zur Täglichen Zusammenfassung enthalten `{duplistatus_link}`. Wenn Nicht festgelegt, wird die gespeicherte Einstellung verwendet; wenn diese ebenfalls leer ist, wird kein Dashboard-Link hinzugefügt. | Nicht festgelegt                      |

`NEXT_TELEMETRY_DISABLED=1` wird vom Docker-Image und von `pnpm build`, `pnpm build-local`, `pnpm start`, `pnpm start-local` und `pnpm dev` gesetzt, sodass Next.js keine anonyme CLI-Telemetrie Sammeln kann. Wenn Sie eine neue Entwicklungsumgebung verwenden oder aus dem Quellcode kompilieren, speichern Sie den Opt-out auch in Ihrer Benutzerkonfiguration und führen Sie `npx next telemetry disable` aus.
