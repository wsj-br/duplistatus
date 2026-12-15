# Sicherheitskonfiguration {/* #security-configuration */}

Die Absicherung von **duplistatus** in der Produktion erfolgt in Schichten, wobei jede Schicht optional ist. Jede hier beschriebene Funktion ist standardmäßig Aus, sodass eine Neuinstallation funktioniert, bis Sie sich entscheiden, sie zu aktivieren. Es gibt drei unabhängige Schichten:

- **API-Schlüssel** — bereichsbezogene Geheimnisse für die externen Upload- und Lese-APIs; meist der einfachste erste Schritt in einem Homelab
- **IP-Zulassungsliste** — CIDR-Beschränkungen für die Admin-Oberfläche, die externen APIs oder beides
- **HTTPS-Reverse-Proxy** — verschlüsselter Datenverkehr, wobei Port `9666` nicht über das öffentliche Internet erreichbar ist

## Empfohlene Reihenfolge {/* #recommended-order */}

1. Halten Sie Port `9666` vom öffentlichen Internet fern: Binden Sie die Anwendung an localhost oder an ein privates Netzwerk.
2. Erstellen Sie [API-Schlüssel](#api-keys) und aktivieren Sie **API-Schlüssel für externe APIs erforderlich**. Dies funktioniert ohne Reverse-Proxy und ist der einfachste erste Schritt.
3. Stellen Sie **duplistatus** über einen [Reverse-Proxy mit HTTPS](#https-with-a-reverse-proxy) bereit.
4. Fügen Sie die Verbindungsadresse des Proxys zu **Vertrauenswürdige Proxys** (oder `IP_TRUSTED_PROXIES`) hinzu, wenn Sie Zulassungslisten verwenden möchten.
5. Aktivieren Sie optional die [IP-Zulassungsliste](#ip-allowlist) für Admin und externe Zugriffe, indem Sie **Erkannte IP** und die Vorschläge für kürzlich verwendete IPs nutzen, um zu verhindern, dass Sie sich selbst aussperren.

## Zugriff mit API-Schlüsseln und IP-Zulassungslisten einschränken {/* #restrict-access-with-api-keys-and-ip-allowlists */}

Diese beiden Einstellungsfunktionen begrenzen, wer auf das Dashboard und die externen Daten-APIs zugreifen kann. Sie sind unabhängig voneinander: Wenn beide aktiviert sind, muss eine Anfrage **beide** Prüfungen bestehen.

### API-Schlüssel {/* #api-keys */}

[API-Schlüssel](../user-guide/settings/api-keys-settings.md) sind der einfachste Schutz, besonders in einem Homelab. Erstellen Sie bereichsbezogene Geheimnisse für Duplicati-Uploads und Homepage-Widgets und fordern Sie diese dann an – ohne dass ein Reverse-Proxy oder eine CIDR-Planung erforderlich ist.

| Bereich | Endpunkte |
|-------|-----------|
| Hochladen | `POST /api/upload` |
| Lesen | `GET /api/summary`, `GET /api/lastbackup/:id`, `GET /api/lastbackups/:id` |

Erstellen Sie mindestens einen Upload-Schlüssel und einen Lese-Schlüssel, **bevor** Sie **API-Schlüssel für externe APIs erforderlich** aktivieren. Andernfalls funktionieren Duplicati-Uploads und Homepage-Widgets nicht mehr, sobald der Schalter aktiviert ist.

Duplicati kann keine benutzerdefinierten Header in seine Anfragen einfügen, daher müssen Sie dessen API-Schlüssel bereitstellen, indem Sie `?api_key=…` an die Berichts-URL anhängen. Beachten Sie, dass die Verwendung der Abfragezeichenfolge den API-Schlüssel in den Zugriffsprotokollen des Reverse-Proxys offenlegt. Für andere Clients, die benutzerdefinierte Header unterstützen, wird empfohlen, stattdessen den Header `X-Api-Key` oder den Header `Authorization: Bearer` für zusätzliche Sicherheit zu verwenden.

Das Upload-Größenlimit und die IP-basierten Ratenbegrenzungen auf derselben Einstellungsseite gelten auch dann, wenn Schlüssel optional sind. API-Schlüssel schützen nur die externen Daten-APIs; sie beschränken nicht die Admin-Oberfläche, die durch Login und optional durch die Admin-IP-Zulassungsliste geschützt ist.

### IP-Zulassungsliste {/* #ip-allowlist */}

[IP-Zulassungsliste](../user-guide/settings/ip-allowlist-settings.md) bietet zwei separate CIDR-Listen, die beide standardmäßig Aus sind:

- **Admin-Oberfläche** — Seiten, Login, CSRF und Sitzungs-APIs
- **Externe APIs** — `/api/upload`, `/api/summary` und `/api/lastbackup*`
- **Health und Ping** — `/api/health` und `/api/ping` bleiben öffentlich, solange beide Listen Aus sind. Wenn eine der Listen Ein ist, akzeptieren sie Loopback sowie CIDRs aus der Admin- **oder** externen Liste, und Nicht-Loopback-Clients werden ratenbegrenzt. App-Ebenen-Limits stoppen keine volumetrische Verbindungsflut; fügen Sie `limit_req` / Caddy `rate_limit` auf dem Reverse-Proxy hinzu, falls die Instanz über das Internet erreichbar ist.

Bevor Sie eine der Listen aktivieren, prüfen Sie **Erkannte IP** unter **Einstellungen → IP-Zulassungsliste** und vergleichen Sie die **Peer-IP** mit der **IP zur Allowlist hinzufügen**. Verwenden Sie **Aktuelle IP hinzufügen** oder die Vorschläge für kürzlich verwendete IPs, damit Sie sich nicht selbst aussperren. Wiederherstellungsschritte finden Sie unter [Locked Out by IP Allowlist](../user-guide/troubleshooting.md#locked-out-by-ip-allowlist).

Wenn **duplistatus** hinter einem Reverse-Proxy steht, konfigurieren Sie zuerst **Vertrauenswürdige Proxys** (siehe [Trusted proxies for IP allowlists](#trusted-proxies-for-ip-allowlists) unten). Ohne diese Konfiguration basieren Entscheidungen der Zulassungsliste auf der Adresse des Proxys anstatt auf der des Clients.

## HTTPS mit einem Reverse-Proxy {/* #https-with-a-reverse-proxy */}

Für Produktionsbereitstellungen stellen Sie **duplistatus** über HTTPS hinter einem Reverse-Proxy bereit. Die folgenden Beispiele behandeln zwei gängige Optionen.

### Option 1: Nginx mit Certbot (Let's Encrypt) {/* #option-1-nginx-with-certbot-lets-encrypt */}

[Nginx](https://nginx.org/) ist ein weit verbreiteter Webserver, der als Reverse-Proxy fungieren kann, und [Certbot](https://certbot.eff.org/) stellt kostenlose TLS-Zertifikate von Let's Encrypt aus.

**Voraussetzungen:**

- Ein Domainname, dessen DNS A- (oder AAAA-) Eintrag auf Ihren Server zeigt
- Nginx auf Ihrem System installiert
- Certbot für Ihr Betriebssystem installiert

**Schritt 1: Nginx und Certbot installieren**

Unter Ubuntu/Debian:

```bash
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx
```

**Schritt 2: Die Nginx-Konfiguration erstellen**

Erstellen Sie `/etc/nginx/sites-available/duplistatus`:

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

Dieses Beispiel **überschreibt** `X-Forwarded-For` und `X-Real-IP` mit `$remote_addr`. Verwenden Sie nicht stattdessen `$proxy_add_x_forwarded_for`: Dies hängt Werte an das an, was der Client gesendet hat, wodurch vom Client gesteuerte Werte in einem Header verbleiben, auf den sich Whitelists verlassen.

**Schritt 3: Die Website Aktivieren und das Zertifikat abrufen**

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/duplistatus /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Obtain the TLS certificate
sudo certbot --nginx -d your-domain.com
```

Certbot fügt die TLS-Einstellungen zu Ihrer Nginx-Konfiguration hinzu und leitet HTTP auf HTTPS um. Es installiert außerdem einen Erneuerungs-Timer, den Sie mit folgendem Befehl überprüfen können:

```bash
sudo certbot renew --dry-run
```

**Dokumentation:**

- [Nginx-Dokumentation](https://nginx.org/en/docs/)
- [Certbot-Dokumentation](https://certbot.eff.org/instructions)
- [Let's Encrypt-Dokumentation](https://letsencrypt.org/docs/)

### Option 2: Caddy {/* #option-2-caddy */}

[Caddy](https://caddyserver.com/) ist ein moderner Webserver, der TLS-Zertifikate automatisch abruft und erneuert, was den Großteil der Arbeit bei der Zertifikatsverwaltung entfallen lässt.

**Voraussetzungen:**

- Ein Domainname, dessen DNS A- (oder AAAA-) Eintrag auf Ihren Server zeigt
- Caddy auf Ihrem System installiert

**Schritt 1: Caddy installieren**

Befolgen Sie die [offizielle Installationsanleitung](https://caddyserver.com/docs/install) für Ihr Betriebssystem.

**Schritt 2: Caddyfile erstellen**

Paketinstallationen lesen `/etc/caddy/Caddyfile`. Legen Sie dessen Inhalt wie folgt fest:

```caddy
your-domain.com {
    reverse_proxy localhost:9666
}
```

Die `reverse_proxy`-Direktive von Caddy setzt die Client-IP-Header für Sie. Sie müssen dennoch die Verbindungsadresse des Proxys unter **Vertrauenswürdige Proxys** auflisten, wenn Sie IP-Zulassungslisten verwenden (siehe [unten](#trusted-proxies-for-ip-allowlists)).

**Schritt 3: Caddy starten oder neu laden**

Wenn Sie Caddy aus einem Paket installiert haben, wenden Sie die Konfiguration über den verwalteten Dienst an:

```bash
sudo systemctl reload caddy
```

Um Caddy stattdessen manuell auszuführen – zum Beispiel über ein Caddyfile im aktuellen Verzeichnis –, stoppen Sie zuerst den verwalteten Dienst, um die Ports 80 und 443 freizugeben, und führen Sie dann Folgendes aus:

```bash
sudo caddy run --config Caddyfile
```

Caddy ruft das Zertifikat beim ersten Aufruf der Website ab und erneuert es vor Ablauf.

**Dokumentation:**

- [Caddy-Dokumentation](https://caddyserver.com/docs/)
- [Caddy Reverse Proxy Guide](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

### Vertrauenswürdige Proxys für IP-Zulassungslisten {/* #trusted-proxies-for-ip-allowlists */}

Binden Sie **duplistatus** an localhost oder ein privates Netzwerk, sodass der Reverse Proxy der einzige öffentliche Listener ist. Port `9666` sollte niemals aus dem Internet erreichbar sein.

Wenn [IP-Zulassungslisten](../user-guide/settings/ip-allowlist-settings.md) aktiviert sind, listen Sie den Proxy unter **Vertrauenswürdige Proxys** auf (oder konfigurieren Sie `IP_TRUSTED_PROXIES`). Die Anwendung berücksichtigt `X-Forwarded-For` und `X-Real-IP` nur, wenn die Verbindungsadresse ein vertrauenswürdiger Proxy ist; andernfalls werden sie ignoriert.

- Konfigurieren Sie den Proxy so, dass diese Header mit der Adresse des verbindenden Clients **überschrieben** werden, wie im Nginx-Beispiel oben. Nicht anhängen.
- Wenn der Proxy auf dem Host läuft und **duplistatus** in einem Container, ist die **Peer-IP** normalerweise das Docker-Bridge-Gateway (zum Beispiel `172.17.0.1`). Tragen Sie diese Adresse oder CIDR in **Vertrauenswürdige Proxys** ein und tragen Sie die echten Client-CIDRs in die Admin- oder externe Zulassungsliste ein.
- Bevor Sie eine Zulassungsliste aktivieren, öffnen Sie **Einstellungen → IP-Zulassungsliste** und prüfen Sie die **Erkannte IP**: Die **Peer-IP** sollte der Proxy (oder das Bridge-Gateway) sein und die **IP zur Allowlist hinzufügen** sollte der Client sein. Wenn die IP zur Allowlist hinzufügen immer noch den Proxy anzeigt, ist die Konfiguration der vertrauenswürdigen Proxys noch nicht korrekt.

### Nach der Aktivierung von HTTPS {/* #after-enabling-https */}

:::info[WICHTIG]
Aktualisieren Sie Ihre duplicati-Serverkonfiguration, um die HTTPS-URL zu verwenden:

```bash
--send-http-json-urls=https://your-domain.com/api/upload
```

Fügen Sie `?api_key=YOUR_UPLOAD_KEY` hinzu, falls API-Schlüssel erforderlich sind. Verwenden Sie bei duplicati-Versionen vor 2.0.9.106 `--send-http-url=https://your-domain.com/api/upload` zusammen mit `--send-http-result-output-format=Json`. Siehe [duplicati-Serverkonfiguration](duplicati-server-configuration.md).
:::

:::tip

- Ersetzen Sie `your-domain.com` in allen Beispielen durch Ihre eigene Domain.
- Bestätigen Sie, dass der DNS-A- (oder AAAA-) Eintrag der Domain auf Ihren Server verweist, bevor Sie ein Zertifikat anfordern.
- Beide Optionen erneuern Zertifikate automatisch: Certbot über seinen systemd-Timer, Caddy über seinen integrierten Zertifikatsmanager.
- Beschränken Sie die Host-Firewall auf Port 443 und halten Sie `80` und `9666` nach außen geschlossen.
:::
