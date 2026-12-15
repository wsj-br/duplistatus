# Monitoring & Health {/* #monitoring--health */}

## Health Check - `/api/health` {/* #health-check---apihealth */}
- **Endpoint**: `/api/health`
- **Method**: GET
- **Beschreibung**: Kostengünstige Liveness-Prüfung für die Anwendung und die SQLite-Verbindung. Docker `HEALTHCHECK` und die Entrypoint-Warteschleife verwenden diese URL auf localhost.
- **Antwort** (healthy):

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

- **Antwort** (degraded):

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

- **Fehlerantwort** (503):

  ```json
  {
    "status": "unhealthy",
    "error": "Database connection failed",
    "message": "Connection timeout",
    "timestamp": "2024-03-20T10:00:00Z"
  }
  ```

- **Hinweise**:
  - Gibt 200 zurück, wenn die Initialisierung abgeschlossen ist und `SELECT 1` erfolgreich ist
  - Gibt 503 zurück, wenn die Initialisierung oder die Verbindungsprüfung fehlschlägt
  - Listet keine Tabellennamen auf und führt keine Dashboard-Abfragen aus
  - Erfordert niemals einen API-Schlüssel
  - Wann immer eine IP-Zulassungsliste aktiviert ist, muss die Client-IP ein Loopback sein oder auf der Admin- oder externen CIDR-Liste stehen (`403` `IP_NOT_ALLOWED` andernfalls)
  - Nicht-Loopback-Clients sind ratenbegrenzt (`429` `PROBE_RATE_LIMITED`, 30/Minute und 120/Stunde). Loopback (`127.0.0.1`, `::1`) wird niemals gedrosselt

## Connectivity Probe - `/api/ping` {/* #connectivity-probe---apiping */}
- **Endpoint**: `/api/ping`
- **Method**: GET
- **Beschreibung**: Kleine `{ "ok": true }`-Antwort, die von der Dashboard-Konnektivitätsprüfung verwendet wird (alle 30 Sekunden).
- **Antwort**:

  ```json
  {
    "ok": true
  }
  ```

- **Hinweise**:
  - Erfordert niemals einen API-Schlüssel oder ein Sitzungs-Cookie
  - Gleiche IP-Zulassungsliste-Vereinigung und Loopback-Regeln wie `/api/health`
  - Nicht-Loopback-Clients sind ratenbegrenzt (`429` `PROBE_RATE_LIMITED`, 60/Minute und 600/Stunde)
