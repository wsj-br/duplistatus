# IP-Zulassungsliste {/* #ip-allowlist */}

Administratoren können einschränken, wer auf die Admin-Oberfläche und die externen Daten-APIs zugreifen kann. Die beiden Listen sind unabhängig voneinander. Beide sind standardmäßig Aus.

![IP-Zulassungsliste](../../assets/screen-settings-ip-allowlist.png)

Die Anwendung liest die TCP-Peer-Adresse aus einem internen Header, der von `scripts/peer-ip.cjs` gesetzt wird. Ein Client kann diesen Header nicht fälschen. **Erkannte IP** zeigt die TCP-**Peer-IP** und die **IP zur Allowlist hinzufügen**, die für Zugriffsentscheidungen verwendet wird (sie stimmen überein, es sei denn, es werden Trusted-Proxy-Header angewendet).

Abgelehnte Anfragen geben HTTP 403 zurück (`IP_NOT_ALLOWED` bei API-Pfaden). Sie werden nicht in das Überwachungsprotokoll geschrieben. Eine ratenbegrenzte `console.warn`-Zeile wird an die Standardausgabe der Anwendung ausgegeben (zum Beispiel `docker logs`) – maximal ein Protokolleintrag pro Client-IP und Oberfläche (Admin, extern oder Probe) pro Minute und zehn pro Stunde –, damit Scanner die Protokolle nicht überfluten können.

## Vertrauenswürdige Proxys {/* #trusted-proxies */}

Aktivieren Sie **Reverse-Proxy-Header vertrauen** nur, wenn duplistatus nicht anders erreichbar ist als über einen Reverse-Proxy, der `X-Forwarded-For` / `X-Real-IP` **überschreibt** (nicht anhängen). Fügen Sie jede Proxy-CIDR mit **Hinzufügen** hinzu (oder fügen Sie eine durch Kommas oder Zeilenumbrüche getrennte Liste ein). Einträge erscheinen als entfernbare Chips. Wenn der TCP-Peer nicht in dieser Liste enthalten ist, werden weitergeleitete Header ignoriert.

## Admin-Oberfläche {/* #admin-interface */}

Wenn Aktiviert, akzeptieren Seiten, Login, CSRF und Sitzungs-APIs nur aufgeführte CIDRs. Fügen Sie Einträge mit **Hinzufügen** hinzu; Ihre aktuelle **IP zur Allowlist hinzufügen** wird als **aktuelle IP** markiert, wenn sie in der Liste enthalten ist. **127.0.0.1** und **::1** sind standardmäßig enthalten und können nicht entfernt werden. **Aktuelle IP hinzufügen** und **Kürzliche Admin-Anmelde-IPs** (aus dem Überwachungsprotokoll) bieten schnelle Vorschläge. Sie können diese Liste nicht aktivieren, es sei denn, Ihre aktuelle IP ist bereits enthalten (oder Sie verbinden sich über Loopback). Eine Sperrung kann wie folgt behoben werden:

```bash
ADMIN_IP_ALLOWLIST_ENABLED=false
```

oder indem Sie Ihre CIDR zu `ADMIN_IP_ALLOWLIST` hinzufügen. Vollständige Wiederherstellungsschritte (Docker neu erstellen, dann Einstellungen korrigieren und die Überschreibung entfernen) finden Sie unter [Locked Out by IP Allowlist](../troubleshooting.md#locked-out-by-ip-allowlist).

## Externe APIs {/* #external-apis */}

Wenn Aktiviert, akzeptieren `/api/upload`, `/api/summary` und `/api/lastbackup*` nur aufgeführte CIDRs.

`/api/health` und `/api/ping` befinden sich nicht allein auf der externen Liste (der Dashboard-Ping kommt von der IP der Admin-Oberfläche). Wenn **eine der beiden** Zulassungslisten aktiviert ist, akzeptieren diese Probes Loopback (`127.0.0.1`, `::1`) und CIDRs aus der **Admin- oder externen** Liste. Nicht aufgeführte IPs erhalten HTTP 403. Wenn beide Listen Aus sind, bleiben die Probes öffentlich.

Nicht-Loopback-Probe-Anfragen sind ebenfalls ratenbegrenzt (HTTP 429, `PROBE_RATE_LIMITED`): `/api/ping` 60/Minute und 600/Stunde; `/api/health` 30/Minute und 120/Stunde. In-Container-Docker-Prüfungen treffen auf localhost und werden nie gedrosselt. Limits auf Anwendungsebene stoppen keine volumetrische Verbindungsflut; legen Sie dies auf den Reverse-Proxy.

Diese Liste ist der Schutz, der verwendet werden sollte, wenn keine API-Schlüssel erforderlich sind. Fügen Sie CIDRs wie bei der Admin-Liste als Chips hinzu. **127.0.0.1** und **::1** sind standardmäßig enthalten und können nicht entfernt werden. **Kürzliche Upload-Quell-IPs** aus dem Überwachungsprotokoll werden als Vorschläge zum schnellen Hinzufügen angeboten.

Wenn sowohl diese Zulassungsliste als auch API-Schlüssel erforderlich sind, muss eine Anfrage **beide** bestehen.

## Umgebungsvariablen-Überschreibungen {/* #environment-overrides */}

| Variable | Zweck |
|----------|---------|
| `IP_TRUSTED_PROXIES` | Kommagetrennte vertrauenswürdige Proxy-CIDRs (impliziert auch trust-proxy) |
| `ADMIN_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `ADMIN_IP_ALLOWLIST` | Kommagetrennte CIDRs |
| `EXTERNAL_API_IP_ALLOWLIST_ENABLED` | `true` / `false` |
| `EXTERNAL_API_IP_ALLOWLIST` | Durch Kommas getrennte CIDRs |

Umgebungsvariablen überschreiben die Datenbank, sodass eine Sperrung ohne die Benutzeroberfläche aufgehoben werden kann.
