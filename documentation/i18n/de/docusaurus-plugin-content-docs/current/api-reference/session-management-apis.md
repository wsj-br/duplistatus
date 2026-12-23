# Sitzungsverwaltung {/* #session-management */}

## Sitzung erstellen - `/api/session` {/* #create-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: POST
- **Beschreibung**: Erstellt eine nicht authentifizierte Sitzung. Verwenden Sie [den Anmeldevorgang](authentication-security.md#session-management), um einen Benutzer zu authentifizieren.
- **Antwort**:

  ```json
  {
    "sessionId": "session-id-string",
    "message": "Session created successfully"
  }
  ```

- **Error Responses**:
  - `500`: Sitzungserstellung Fehlgeschlagen
- **Notes**:
  - Setzt das veraltete HTTP-only `session` Cookie mit einem maximalen Alter von 90 Tagen
  - Gewährt keinen Zugriff auf Endpunkte, die einen angemeldeten Benutzer erfordern

## Sitzung validieren - `/api/session` {/* #validate-session---apisession */}
- **Endpoint**: `/api/session`
- **Method**: GET
- **Beschreibung**: Validiert eine bestehende Sitzung. Es wird nicht geprüft, ob ein Benutzer angemeldet ist; verwenden Sie dafür `GET /api/auth/me`.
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
- **Beschreibung**: Macht die Aktuell Sitzung ungültig. Für ein normales Benutzer-Abmelden verwenden Sie [`POST /api/auth/logout`](authentication-security.md#logout---apiauthlogout).
- **Antwort**:

  ```json
  {
    "message": "Session deleted successfully"
  }
  ```

- **Error Responses**:
  - `500`: Sitzungslöschung Fehlgeschlagen
- **Notes**:
  - Löscht die Sitzung vom Server und Client
  - Löscht das veraltete `session` Cookie

## CSRF-Token abrufen - `/api/csrf` {/* #get-csrf-token---apicsrf */}
- **Endpoint**: `/api/csrf`
- **Method**: GET
- **Beschreibung**: Ruft ein CSRF-Token für die Aktuell Sitzung ab. Wenn kein Sitzungs-Cookie vorhanden ist, erstellt dieser Endpunkt eine Vor-Anmelde-Sitzung.
- **Antwort**:

  ```json
  {
    "token": "csrf-token-string",
    "message": "CSRF token generated successfully"
  }
  ```

- **Error Responses**:
  - `500`: CSRF-Token-Generierung Fehlgeschlagen
- **Notes**:
  - Erfordert keinen angemeldeten Benutzer
  - Das Token ist an die Aktuell Sitzung gebunden. Fordern Sie nach der Anmeldung ein weiteres an, da dies eine neue Sitzung erstellt.
  - Die Antwort setzt `sessionId`; das Aktualisieren des Cookies verlängert nicht die serverseitige Ablaufzeit einer bestehenden Sitzung.
