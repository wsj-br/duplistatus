# duplicati-Konfiguration (erforderlich) {/* #duplicati-server-configuration-required */}

Damit diese Anwendung ordnungsgemäß funktioniert, muss jeder Ihrer duplicati-Server so konfiguriert sein, dass er für jeden Backup-Lauf HTTP-Berichte an den **duplistatus**-Server sendet.

Administratoren können diese Konfiguration über **duplistatus** anwenden: Öffnen Sie **Einstellungen → Server**, klicken Sie auf [Neuen Server einrichten](../user-guide/settings/server-settings.md#set-up-new-server), geben Sie den duplicati-Hostname, Port und Passwort ein, bestätigen Sie die **duplistatus**-URL und lassen Sie **Backup-Protokolle jetzt sammeln** auf Ein, wenn Sie den vorhandenen Verlauf sofort importieren möchten. **duplistatus** stellt eine Verbindung zu duplicati her, schreibt die Berichtsoptionen für diese duplicati-Version und registriert den Server. Sie können auch einen bereits registrierten Server auswählen, um dessen Berichtseinstellungen zu aktualisieren.

Um Duplicati selbst zu konfigurieren, wenden Sie diese Konfiguration auf jeden Ihrer Duplicati-Server an:

1. **Backup konfigurieren:** Wählen Sie auf der duplicati-Konfiguration Seite **Einstellungen** aus und fügen Sie im Abschnitt **Standard** die folgenden Optionen hinzu.

![duplicati-Konfiguration](/img/duplicati-options.png)

Ersetzen Sie `my.local.server` durch den Hostname oder die IP-Adresse, die der duplicati-Server verwendet, um **duplistatus** zu erreichen. Siehe [Duplicati und duplistatus auf demselben Host](#duplicati-and-duplistatus-on-the-same-host), falls beide auf derselben Maschine ausgeführt werden.

Siehe die Dokumentation zu [HTTP-Benachrichtigungen](https://docs.duplicati.com/monitoring-and-notifications/sending-reports-via-email/sending-http-notifications) von duplicati für die Referenz der Optionen.

### Empfohlene Optionen (duplicati 2.0.9.106 und neuer) {/* #recommended-options-duplicati-209106-and-later */}

`--send-http-json-urls` sendet bereits JSON, daher ist `--send-http-result-output-format=Json` nicht erforderlich (und wird für diese URLs ignoriert).

| Erweiterte Option              | Wert                                    |
    | ---------------------------- | ---------------------------------------- |
    | `send-http-json-urls`        | `http://my.local.server:9666/api/upload` (fügen Sie `?api_key=` hinzu, wenn API-Schlüssel erforderlich sind) |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |
    | `allow-paths-in-log-messages` | `true`                                  |

Alternativ können Sie auf **Bearbeiten als Text** klicken und die unten stehenden Zeilen kopieren, wobei Sie `my.local.server` durch Ihre tatsächliche Serveradresse ersetzen.

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Wenn [API-Schlüssel](../user-guide/settings/api-keys-settings.md) erforderlich sind, hängen Sie den Schlüssel für den Upload-Bereich an die URL an:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload?api_key=YOUR_UPLOAD_KEY
```

duplicati kann keine benutzerdefinierten HTTP-Header setzen. Der Abfrageparameter ist die unterstützte Methode zum Senden des Schlüssels. Zugriffsprotokolle von Reverse-Proxys enthalten das Geheimnis; schränken Sie daher den Zugriff auf diese Protokolle ein.

`--send-http-max-log-lines=500` hält den JSON-Bericht weit unter der Standard-Upload-Größe von 5 MB. `--send-http-max-log-lines=0` (unbegrenzt) kann diese Obergrenze überschreiten und einen HTTP 413-Fehler zurückgeben. Erhöhen Sie das Limit unter Einstellungen → API-Schlüssel, falls Sie größere Berichte benötigen.

### Ältere duplicati-Versionen {/* #older-duplicati-versions */}

Wenn Ihr duplicati-Server älter als 2.0.9.106 ist, verwenden Sie die Legacy-URL-Option und setzen Sie das Ergebnisformat auf JSON:

| Erweiterte Option                  | Wert                                    |
    | -------------------------------- | ---------------------------------------- |
    | `send-http-url`                  | `http://my.local.server:9666/api/upload` |
    | `send-http-result-output-format` | `Json`                                   |
    | `send-http-log-level`            | `Information`                            |
    | `send-http-max-log-lines`        | `500`                                    |

```bash
--send-http-url=http://my.local.server:9666/api/upload
--send-http-result-output-format=Json
--send-http-log-level=Information
--send-http-max-log-lines=500
```

### Protokollzeilen und Verfügbare Versionen {/* #log-lines-and-available-versions */}

**Wichtige Hinweise zu Meldungen, die von Duplicati gesendet werden:**

- Wenn Sie `--send-http-log-level=Information` weglassen, werden keine Protokollmeldungen an **duplistatus** gesendet, sondern nur Statistiken. Dies verhindert, dass die **Liste** der Verfügbare Versionen funktioniert.
- Der Standardwert von Duplicati ist `--send-http-max-log-lines=100`. Der empfohlene Wert ist `500`. Duplicati behält die **ersten** N Protokollzeilen. Die Zeilen, die für die Liste der Verfügbare Versionen (`Backups to consider`) verwendet werden, befinden sich normalerweise in diesen ersten Hunderten von Zeilen; `100` ist oft zu wenig.
- `--send-http-max-log-lines=0` bedeutet unbegrenzt. Verwenden Sie dies nur, wenn die Versionsliste immer noch fehlt und Sie **nicht** auch Berichte an [Duplicati Monitoring](https://www.duplicati-monitoring.com/) senden. Unbegrenzte Protokolle können dazu führen, dass dieser Dienst bei großen Aufträgen den HTTP-Fehler 500 zurückgibt.
- Die **Anzahl** der Verfügbare Versionen stammt weiterhin aus den JSON-Statistiken (`BackupListCount`), selbst wenn die detaillierte Zeitstempel-Liste fehlt. Wenn das Listensymbol ausgegraut ist, erhöhen Sie das Limit (oder verwenden Sie `0`, wenn Sie nur an **duplistatus** berichten).
- Setzen Sie ab Duplicati 2.4.1.0 `--allow-paths-in-log-messages=true`. Ohne diese Einstellung ersetzt Duplicati die Aufbewahrungsdaten in `Backups to consider` durch `-redacted-`, und die **Liste** der Verfügbare Versionen bleibt leer. Die Option enthält auch lokale Dateipfade aus Warnungen und Fehlern im HTTP-Bericht. Lassen Sie `--reduced-reporting` nicht gesetzt, da diese Option den Meldungstext entfernt. `--http-report-status-allow-paths-in-log-messages` gilt nur für den Live-Status-Reporter und lässt das Ergebnis-JSON unverändert. Siehe [Version list empty after Duplicati 2.4.1.0](../user-guide/troubleshooting.md#version-list-empty-after-duplicati-2410).

:::tip
Nach der Konfiguration des **duplistatus**-Servers sammeln Sie die Sicherungsprotokolle für alle Ihre Duplicati-Server mithilfe von [Collect Backup Logs](../user-guide/collect-backup-logs.md).
:::

### Berichterstattung an duplistatus und Duplicati Monitoring {/* #reporting-to-duplistatus-and-duplicati-monitoring */}

Sie können Berichte vom **selben** Duplicati-Server gleichzeitig an **duplistatus** und [Duplicati Monitoring](https://www.duplicati-monitoring.com/) senden. **duplistatus** muss JSON empfangen. Duplicati Monitoring erwartet form-codierte Berichte. Verweisen Sie `--send-http-form-urls` nicht auf `/api/upload`.

Legen Sie auf diesem Duplicati-Server die Standardoptionen wie folgt fest:

```bash
--send-http-json-urls=http://my.local.server:9666/api/upload
--send-http-form-urls=https://www.duplicati-monitoring.com/log/<your-endpoint>
--send-http-log-level=Information
--send-http-max-log-lines=500
--allow-paths-in-log-messages=true
```

Ersetzen Sie `<your-endpoint>` durch die URL aus Ihrem Duplicati Monitoring-Konto.

- Bevorzugen Sie diese dedizierten Optionen. Behalten Sie `--send-http-url` nicht zusätzlich bei, wenn es auf dieselben Ziele verweist, es sei denn, Sie benötigen die Legacy-Option noch.
- `--send-http-log-level` und `--send-http-max-log-lines` gelten für **jedes** HTTP-Ziel. Sie können nicht ein vollständiges Protokoll an **duplistatus** und einen kurzen Bericht an Duplicati Monitoring senden.
- Verwenden Sie `500`, nicht `0`. Wenn Duplicati Monitoring bei großen Aufträgen weiterhin HTTP 500 zurückgibt, senken Sie das Limit weiter (oder lassen Sie `Information` weg), in dem Wissen, dass die **Liste** der Versionen möglicherweise fehlt. Wenn die Liste fehlt, aber Monitoring funktioniert, erhöhen Sie das Limit. Berichten Sie alternativ für diese Aufträge nur an **duplistatus**.

:::caution
Wenn ein HTTP-Ziel fehlschlägt (Ausfall oder HTTP 500), sendet Duplicati möglicherweise die verbleibenden Berichte nicht. Form-URLs werden zuerst gesendet, dann JSON-URLs. Ein Ausfall oder ein 500-Fehler von Duplicati Monitoring kann daher den JSON-Bericht an **duplistatus** blockieren.
:::

[Collect Backup Logs](../user-guide/collect-backup-logs.md) hängt nicht von der HTTP-Berichterstattung ab. Verwenden Sie es, um einen Lauf nachzutragen, der nicht empfangen wurde.

### Duplicati und duplistatus auf demselben Host {/* #duplicati-and-duplistatus-on-the-same-host */}

Die Upload-URL muss **vom Duplicati-Prozess** aus erreichbar sein, nicht von Ihrem Browser.

- **Duplicati auf dem Host, duplistatus in Docker mit veröffentlichtem Port `9666`:** `http://127.0.0.1:9666/api/upload` (oder die LAN-IP des Hosts).
- **Beide in Docker in einem gemeinsamen Netzwerk:** `http://duplistatus:9666/api/upload` (der Compose-Dienst oder Container-Name). `localhost` innerhalb des Duplicati-Containers ist dieser Container, nicht **duplistatus**.
- **HTTPS-Reverse-Proxy auf demselben Host:** Verwenden Sie die öffentliche HTTPS-URL wie in [Security Configuration](security-configuration.md).

Collect Backup Logs ist die umgekehrte Richtung: Vom **duplistatus**-Container aus ist `localhost:8200` nicht Duplicati auf dem Host. Verwenden Sie die Host-IP, `host.docker.internal` (Docker Desktop oder einen zusätzlichen Host, den Sie konfiguriert haben) oder den Duplicati-Container-Namen.

2. **Optional - Remote-UI-Zugriff erlauben:** Wenn Sie direkt über die **duplistatus**-Dashboard-Links auf die duplicati-Weboberfläche zugreifen möchten, melden Sie sich bei [Duplicati's UI](https://docs.duplicati.com/getting-started/set-up-a-backup-in-the-ui) an, wählen Sie **Einstellungen** und erlauben Sie den Remote-Zugriff, einschließlich einer Liste von Hostnamen (oder verwenden Sie `*`). Wenn Sie dies überspringen, empfängt **duplistatus** weiterhin Sicherungsberichte, aber die direkten Links zur duplicati-UI funktionieren nicht.

:::info
Wenn Sie den Remote-Zugriff in Duplicati nicht aktivieren, funktionieren die Links in **Duplistatus** für den Zugriff auf die __Duplicati-Benutzeroberfläche__ nicht.
:::

![Duplicati-Einstellungen](/img/duplicati-settings.png)

:::caution
Aktivieren Sie den Remote-Zugriff nur, wenn Ihr Duplicati-Server durch ein sicheres Netzwerk geschützt ist
(z. B. VPN, privates LAN oder Firewall-Regeln). Das Freigeben der Duplicati-Benutzeroberfläche im öffentlichen Internet
ohne angemessene Sicherheitsmaßnahmen könnte zu unbefugtem Zugriff führen.

Es wird empfohlen, Tailscale, Headscale, NetBird, ZeroTier, Nebula, Twingate, Pritunl, Cloudflare Access, Wireguard oder ähnliche Lösungen zu verwenden, um sicher von außerhalb Ihres lokalen Netzwerks auf Ihre Server zuzugreifen.
:::
