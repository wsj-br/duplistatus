# Sitzungsverwaltung {/* #session-management */}

## Sitzung erstellen - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: POST
- **Beschreibung**: Erstellt eine neue Sitzung für den Benutzer.
- **Antwort**:

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Fehler**-Antworten:
  - `500`: Sitzungserstellung fehlgeschlagen
- **Hinweise**:
  - Erstellt eine neue Sitzung mit 24-stündiger Gültigkeitsdauer
  - Setzt ein HTTP-only-Sitzungscookie
  - Erforderlich für den Zugriff auf geschützte Endpunkte

## Sitzung validieren - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: GET
- **Beschreibung**: Validiert eine bestehende Sitzung.
- **Antwort** (gültig):

  ```json
  {
    "valid": true,
    "sessionId": "session-id-string"
  }
  ```

- **Antwort** (ungültig):

  ```json
  {
    "valid": false,
    "error": "No session cookie"
  }
  ```

- **Fehler**-Antworten:
  - `401`: Kein Sitzungscookie oder keine Sitzungs-ID vorhanden
  - `500`: Sitzungsvalidierung fehlgeschlagen
- **Hinweise**:
  - Überprüft, ob das Sitzungscookie vorhanden und gültig ist
  - Gibt bei Gültigkeit die Sitzungs-ID zurück

## Sitzung löschen - `/api/session` {/* #delete-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: DELETE
- **Beschreibung**: Löscht die Aktuell Sitzung (Abmelden).
- **Antwort**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Fehler**-Antworten:
  - `500`: Sitzungslöschung fehlgeschlagen
- **Hinweise**:
  - Löscht die Sitzung auf Server und Client
  - Entfernt das Sitzungscookie

## CSRF-Token abrufen - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Method**: GET
- **Beschreibung**: Generiert ein CSRF-Token für die Aktuell Sitzung.
- **Antwort**:

  ```json
  {
    "csrfToken": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Fehler**-Antworten:
  - `401`: Keine Sitzung gefunden oder Sitzung ungültig/Abgelaufen
  - `500`: CSRF-Token-Generierung fehlgeschlagen
- **Hinweise**:
  - Erfordert eine gültige Sitzung
  - CSRF-Token ist für Alle zustandsändernden Operationen erforderlich
  - Token ist an die Aktuell Sitzung gebunden
