# Datenbankschema {/* #database-schema */}

Dieses Dokument beschreibt das SQLite-Datenbankschema, das von duplicati verwendet wird, um Daten zu Sicherungsvorgängen zu speichern.

## Speicherort der Datenbank {/* #database-location */}

Die Datenbank wird im Anwendungsdatenverzeichnis gespeichert:
- **Standard**: `/app/data/backups.db`
- **Docker-Volume**: `duplistatus_data:/app/data`
- **Dateiname**: `backups.db`

Das Datenverzeichnis enthält auch `.duplistatus.key`, das zum Wiederherstellen verschlüsselter Einstellungen benötigt wird. Siehe [Database Backup](../user-guide/settings/database-maintenance.md#database-backup).

## Datenbank-Migrationssystem {/* #database-migration-system */}

duplistatus verwendet ein automatisiertes Migrationssystem, um Änderungen am Datenbankschema zwischen Versionen zu verwalten.

### Migrationsversionsverlauf {/* #migration-version-history */}

Im Folgenden sind die historischen Migrationsversionen aufgeführt, die die Datenbank in ihren aktuellen Zustand versetzt haben:

- **Schema v1.0** (Anwendung v0.6.x und früher): Ursprüngliches Datenbankschema mit Tabellen für Maschinen und Sicherungen
- **Schema v2.0** (Anwendung v0.7.x): Fehlende Spalten und Konfigurationstabelle hinzugefügt
- **Schema v3.0** (Anwendung v0.7.x): Tabelle „machines“ in „servers“ umbenannt, Spalte server_url hinzugefügt
- **Schema v3.1** (Anwendung v0.8.x): Sicherungsdatenfelder erweitert, Spalte server_password hinzugefügt
- **Schema v4.0** (Anwendung v0.9.x / v1.0.x): Benutzerzugriffssteuerung hinzugefügt (Tabellen users, sessions, audit_log)
- **Schema v4.1** (Anwendung v1.5.x): `api_keys` und Standardkonfigurationsschlüssel für optionale API-Schlüssel-Authentifizierung, IP-Allowlists und Upload-Limits hinzugefügt
- **Schema v4.2** (Anwendung v1.5.x): `daily_summary_deliveries`-Ledger und Standard-`daily_summary`-Konfiguration für optionale Benachrichtigungen zur täglichen Zusammenfassung hinzugefügt
- **Schema v4.3** (Anwendung v1.5.x): `users.access_all_servers` und `user_servers` für benutzerbezogenen Serverzugriff hinzugefügt
- **Schema v4.4** (Anwendung v1.6.0): `server_groups`, `servers.group_id`, `users.access_group_id`, Tägliche Zusammenfassung-Berichte für Gruppen und Zustellungszeilen pro Empfänger hinzugefügt
- **Schema v4.5** (Anwendung v1.6.0): `server_groups.notification_recipients_json` für E-Mail-Empfänger für Backups und `api_keys.group_id` für eine optionale Gruppe für einen Lesen- oder Hochladen-Schlüssel hinzugefügt

Version 1.6.0 verwendet **Schema v4.5**.

### Migrationsprozess {/* #migration-process */}

1. **Automatische Sicherung**: Erstellt vor der Migration eine Sicherung
2. **Schema-Aktualisierung**: Aktualisiert die Datenbankstruktur
3. **Datenmigration**: Erhält vorhandene Daten
4. **Überprüfung**: Bestätigt die erfolgreiche Migration

## Tabellen {/* #tables */}

### Server-Tabelle {/* #servers-table */}

Speichert Informationen über die überwachten duplicati-Server.

#### Felder {/* #fields */}

| Feld             | Typ             | Beschreibung                        |
|-------------------|------------------|------------------------------------|
| `id`              | TEXT PRIMARY KEY | Eindeutige Server-Kennung           |
| `name`            | TEXT NOT NULL    | Servername von duplicati         |
| `server_url`      | TEXT             | duplicati Server-URL               |
| `alias`           | TEXT             | Benutzerdefinierter Anzeigename         |
| `note`            | TEXT             | Benutzerdefinierte Notizen/Beschreibung     |
| `server_password` | TEXT             | Server-Passwort für die Authentifizierung |
| `group_id`        | TEXT             | Optionale Servergruppe; null bedeutet Nicht gruppiert. Das Löschen der Gruppe löscht diesen Wert |
| `created_at`      | DATETIME         | Zeitstempel der Server-Erstellung          |

### Sicherungstabelle {/* #backups-table */}

Speichert Daten zu Sicherungsvorgängen, die von duplicati-Servern empfangen wurden.

#### Schlüsselfelder {/* #key-fields */}

| Feld              | Typ              | Beschreibung                                    |
|--------------------|-------------------|------------------------------------------------|
| `id`               | TEXT PRIMARY KEY  | Eindeutige Sicherungskennung                       |
| `server_id`        | TEXT NOT NULL     | Verweis auf die Server-Tabelle                     |
| `backup_name`      | TEXT NOT NULL     | Name des Sicherungsauftrags                                |
| `backup_id`        | TEXT NOT NULL     | Sicherungs-ID von duplicati                       |
| `date`             | DATETIME NOT NULL | Zeit der Sicherungsausführung                          |
| `status`           | TEXT NOT NULL     | Sicherungsstatus (Erfolgreich, Warnung, Fehler, Fatal) |
| `duration_seconds` | INTEGER NOT NULL  | Dauer in Sekunden                            |
| `size`             | INTEGER           | Größe der Quelldateien                           |
| `uploaded_size`    | INTEGER           | Größe der hochgeladenen Daten                          |
| `examined_files`   | INTEGER           | Anzahl der untersuchten Dateien                       |
| `warnings`         | INTEGER           | Anzahl der Warnungen                             |
| `errors`           | INTEGER           | Anzahl der Fehler                               |
| `created_at`       | DATETIME          | Zeitstempel der Datensatzerstellung                      |

#### Meldungen-Arrays (JSON-Speicher) {/* #message-arrays-json-storage */}

| Feld               | Typ | Beschreibung                             |
|---------------------|------|-----------------------------------------|
| `messages_array`    | TEXT | JSON-Array von Protokollmeldungen              |
| `warnings_array`    | TEXT | JSON-Array von Warnmeldungen          |
| `errors_array`      | TEXT | JSON-Array von Fehlermeldungen            |
| `available_backups` | TEXT | JSON-Array von verfügbaren Backup-Versionen |

#### Felder für Dateioperationen {/* #file-operation-fields */}

| Feld                 | Typ    | Beschreibung                  |
|-----------------------|---------|------------------------------|
| `examined_files`      | INTEGER | Während der Sicherung untersuchte Dateien |
| `opened_files`        | INTEGER | Für die Sicherung geöffnete Dateien      |
| `added_files`         | INTEGER | Zur Sicherung hinzugefügte neue Dateien    |
| `modified_files`      | INTEGER | In der Sicherung geänderte Dateien     |
| `deleted_files`       | INTEGER | Aus der Sicherung gelöschte Dateien    |
| `deleted_folders`     | INTEGER | Aus der Sicherung gelöschte Ordner  |
| `added_folders`       | INTEGER | Zur Sicherung hinzugefügte Ordner      |
| `modified_folders`    | INTEGER | In der Sicherung geänderte Ordner   |
| `not_processed_files` | INTEGER | Nicht verarbeitete Dateien          |
| `too_large_files`     | INTEGER | Zu große Dateien für die Verarbeitung   |
| `files_with_error`    | INTEGER | Dateien mit Fehlern            |
| `added_symlinks`      | INTEGER | Hinzugefügte symbolische Links         |
| `modified_symlinks`   | INTEGER | Geänderte symbolische Links      |
| `deleted_symlinks`    | INTEGER | Gelöschte symbolische Links       |

#### Dateigröße-Felder {/* #file-size-fields */}

| Feld                    | Typ    | Beschreibung                          |
|--------------------------|---------|--------------------------------------|
| `size_of_examined_files` | INTEGER | Größe der während der Sicherung untersuchten Dateien |
| `size_of_opened_files`   | INTEGER | Größe der für die Sicherung geöffneten Dateien      |
| `size_of_added_files`    | INTEGER | Größe der neuen zur Sicherung hinzugefügten Dateien    |
| `size_of_modified_files` | INTEGER | Größe der in der Sicherung geänderten Dateien     |

#### Vorgangsstatus-Felder {/* #operation-status-fields */}

| Feld                    | Typ              | Beschreibung                    |
|--------------------------|-------------------|--------------------------------|
| `parsed_result`          | TEXT NOT NULL     | Geparstes Vorgangsergebnis        |
| `main_operation`         | TEXT NOT NULL     | Hauptvorgangstyp            |
| `interrupted`            | BOOLEAN           | Ob die Sicherung unterbrochen wurde |
| `partial_backup`         | BOOLEAN           | Ob die Sicherung teilweise war     |
| `dryrun`                 | BOOLEAN           | Ob die Sicherung ein Probelauf war   |
| `version`                | TEXT              | Verwendete duplicati Version         |
| `begin_time`             | DATETIME NOT NULL | Startzeit der Sicherung              |
| `end_time`               | DATETIME NOT NULL | Endzeit der Sicherung                |
| `warnings_actual_length` | INTEGER           | Tatsächliche Anzahl der Warnungen          |
| `errors_actual_length`   | INTEGER           | Tatsächliche Anzahl der Fehler            |
| `messages_actual_length` | INTEGER           | Tatsächliche Anzahl der Meldungen          |

#### Backend-Statistiken-Felder {/* #backend-statistics-fields */}

| Feld                            | Typ     | Beschreibung                       |
|----------------------------------|----------|-----------------------------------|
| `bytes_downloaded`               | INTEGER  | Vom Ziel heruntergeladene Bytes |
| `known_file_size`                | INTEGER  | Bekannte Dateigröße auf dem Ziel    |
| `last_backup_date`               | DATETIME | Datum letztes Backup auf dem Ziel   |
| `backup_list_count`              | INTEGER  | Anzahl der Sicherung-Versionen         |
| `reported_quota_error`           | BOOLEAN  | Kontingent-Fehler gemeldet              |
| `reported_quota_warning`         | BOOLEAN  | Kontingent-Warnung gemeldet            |
| `backend_main_operation`         | TEXT     | Hauptvorgang des Backends            |
| `backend_parsed_result`          | TEXT     | Geparstes Ergebnis des Backends             |
| `backend_interrupted`            | BOOLEAN  | Backend-Vorgang unterbrochen     |
| `backend_version`                | TEXT     | Version des Backends                   |
| `backend_begin_time`             | DATETIME | Startzeit des Backend-Vorgangs      |
| `backend_duration`               | TEXT     | Dauer des Backend-Vorgangs        |
| `backend_warnings_actual_length` | INTEGER  | Anzahl der Warnungen des Backends            |
| `backend_errors_actual_length`   | INTEGER  | Anzahl der Fehler des Backends              |

### Konfigurationstabelle {/* #configurations-table */}

Speichert die Konfigurationseinstellungen der Anwendung.

#### Felder {/* #fields-1 */}

| Feld   | Typ                      | Beschreibung                |
|---------|---------------------------|----------------------------|
| `key`   | TEXT PRIMARY KEY NOT NULL | Konfigurationsschlüssel          |
| `value` | TEXT                      | Konfigurationswert (JSON) |

#### Allgemeine Konfigurationsschlüssel {/* #common-configuration-keys */}

- `email_config`: E-Mail-Benachrichtigungseinstellungen
- `ntfy_config`: NTFY-Benachrichtigungseinstellungen
- `overdue_tolerance`: Toleranzeinstellungen für Überfälliges Backup
- `notification_templates`: Vorlagen für Benachrichtigungsnachrichten
- `daily_summary`: Modus „Tägliche Zusammenfassung“, Zeitplan, Zeitzone, optionale „Öffentliche Dashboard-URL“ und optionaler „SMTP-Empfänger“-Override (`smtpRecipient`; leer bedeutet Verwendung der „E-Mail-Einstellungen“; eine durch Kommas getrennte Liste ersetzt diesen Empfänger, und jede Adresse erhält dieselbe Zusammenfassung)
- `cron_service`: Cron-Task-Zeitpläne, einschließlich `daily-summary-dispatch` (`minute hour * * *` von `daily_summary.utcTime`)
- `audit_retention_days`: Aufbewahrungszeitraum für die „Aufbewahrung der Audit-Protokolle“ (Standard: 90 Tage)
- `user.<userId>`: Anzeige- und Sprachpräferenzen pro „Benutzer“ (JSON). „Erstellt“, wenn der „Benutzer“ seine Präferenzen zum ersten Mal speichert oder importiert. Wird mit dem Benutzerkonto gelöscht.

### Datenbank-Versionstabelle {/* #database-version-table */}

Verfolgt die Datenbank-Schema-Version für Migrationszwecke.

#### Felder {/* #fields-2 */}

| Feld        | Typ             | Beschreibung                |
|--------------|------------------|----------------------------|
| `version`    | TEXT PRIMARY KEY | Datenbank-Version           |
| `applied_at` | DATETIME         | Wann die Migration angewendet wurde |

### Benutzertabelle {/* #users-table */}

Speichert Benutzerkontoinformationen für Authentifizierung und Zugriffskontrolle.

#### Felder {/* #fields-3 */}

| Feld                   | Typ                 | Beschreibung                         |
|-------------------------|----------------------|-------------------------------------|
| `id`                    | TEXT PRIMARY KEY     | Eindeutige Benutzerkennung              |
| `username`              | TEXT UNIQUE NOT NULL | Benutzername für die Anmeldung                  |
| `password_hash`         | TEXT NOT NULL        | Bcrypt-gehashtes Passwort              |
| `is_admin`              | BOOLEAN NOT NULL     | Ob der Benutzer Admin-Rechte hat   |
| `access_all_servers`    | INTEGER NOT NULL     | `1`, wann der Benutzer jeden Aktuell und zukünftigen Server sieht. Administratoren bleiben bei `1` |
| `access_group_id`       | TEXT                 | Wann `access_all_servers` `0` ist, die einzige Gruppe, die dieser Benutzer sehen kann. Null ohne `user_servers`-Zeilen bedeutet Keine Server. Das Löschen der Gruppe löscht diesen Wert und stellt den Zugriff auf alle Server nicht wieder her |
| `must_change_password`  | BOOLEAN              | Ob eine Passwortänderung erforderlich ist |
| `created_at`            | DATETIME             | Zeitstempel der Kontoerstellung          |
| `updated_at`       | DATETIME         | Zeitstempel der letzten Aktualisierung                                                       |
| `last_login_at`         | DATETIME             | Zeitstempel der Zuletzt erfolgreichen Anmeldung     |
| `last_login_ip`         | TEXT                 | IP-Adresse der letzten Anmeldung            |
| `failed_login_attempts` | INTEGER              | Anzahl der fehlgeschlagenen Anmeldeversuche      |
| `locked_until`          | DATETIME             | Ablauf der Kontosperrung (falls gesperrt) |

### Sessions-Tabelle {/* #sessions-table */}

Speichert Benutzersitzungsdaten für Authentifizierung und Sicherheit.

#### Felder {/* #fields-4 */}

| Feld             | Typ              | Beschreibung                                                      |
|-------------------|-------------------|------------------------------------------------------------------|
| `id`              | TEXT PRIMARY KEY  | Sitzungskennung                                               |
| `user_id`         | TEXT              | Verweis auf die Benutzertabelle (nullable für nicht authentifizierte Sitzungen) |
| `created_at`      | DATETIME          | Zeitstempel der Sitzungserstellung                                       |
| `last_accessed`   | DATETIME          | Zeitstempel des letzten Zugriffs                                            |
| `expires_at`      | DATETIME NOT NULL | Zeitstempel des Sitzungsablaufs                                     |
| `ip_address`      | TEXT              | IP-Adresse des Sitzungsursprungs                                     |
| `user_agent`    | TEXT                              | User-Agent-Zeichenfolge                                           |
| `csrf_token`      | TEXT              | CSRF-Token für die Sitzung                                       |
| `csrf_expires_at` | DATETIME          | Ablauf des CSRF-Tokens                                            |

### Überwachungsprotokoll-Tabelle {/* #audit-log-table */}

Speichert den Überwachungspfad von Benutzeraktionen und Systemereignissen.

#### Felder {/* #fields-5 */}

| Feld           | Typ                              | Beschreibung                                                       |
|-----------------|-----------------------------------|-------------------------------------------------------------------|
| `id`            | INTEGER PRIMARY KEY AUTOINCREMENT | Eindeutige Kennung des Überwachungsprotokolleintrags                                 |
| `timestamp`     | DATETIME                          | Zeitstempel des Ereignisses                                                   |
| `user_id`       | TEXT                              | Verweis auf die Benutzer-Tabelle (nullable)                       |
| `username`      | TEXT                              | Benutzername zum Zeitpunkt der Aktion                             |
| `action`        | TEXT NOT NULL                     | Ausgeführte Aktion                                                |
| `category`      | TEXT NOT NULL                     | Kategorie der Aktion (z. B. 'authentication', 'settings', 'backup') |
| `target_type`   | TEXT                              | Typ des Ziels (z. B. 'server', 'backup', 'user')                 |
| `target_id`     | TEXT                              | Kennung des Ziels                                                 |
| `details`       | TEXT                              | Zusätzliche Details (JSON)                                        |
| `ip_address`    | TEXT                              | IP-Adresse des Anfragenden                                        |
| `user_agent`    | TEXT                              | User-Agent-Zeichenfolge                                           |
| `status`        | TEXT NOT NULL                     | Status der Aktion ('success', 'failure', 'error')                 |
| `error_message` | TEXT                              | Fehlermeldung, falls die Aktion fehlgeschlagen ist                |

### API-Schlüssel Tabelle {/* #api-keys-table */}

Speichert gehashte API-Schlüssel für die externen HTTP-APIs. Das Klartext-Geheimnis wird nur einmal bei der Erstellung angezeigt und niemals gespeichert.

#### Felder {/* #fields-6 */}

| Feld          | Typ             | Beschreibung                                             |
|----------------|------------------|----------------------------------------------------------|
| `id`           | TEXT PRIMARY KEY | Eindeutige Schlüsselkennung                              |
| `name`         | TEXT NOT NULL    | Anzeigename                                              |
| `key_hash`     | TEXT UNIQUE      | SHA-256-Hash des Geheimnisses                            |
| `key_prefix`   | TEXT             | Die ersten vier Zeichen des Geheimnisses (für Fingerabdrücke) |
| `key_suffix`   | TEXT             | Zuletzt vier Zeichen des Geheimnisses (für Fingerabdrücke) |
| `scope`        | TEXT NOT NULL    | `upload` oder `read`                                       |
| `description`  | TEXT             | Optionale Beschreibung                                     |
| `enabled`      | INTEGER          | `1`, wann der Schlüssel aktiv ist                               |
| `created_at`   | DATETIME         | Erstellt Zeitstempel                                       |
| `created_by`   | TEXT             | Benutzer-ID des Administrators, der den Schlüssel erstellt hat         |
| `expires_at`   | DATETIME         | Optionales Ablaufdatum                                          |
| `last_used_at` | DATETIME         | Zuletzt erfolgreiche Verwendung                                      |
| `usage_count`  | INTEGER          | Anzahl der erfolgreichen Verwendungen                                     |
| `group_id`     | TEXT             | Optionale Gruppe für einen Lesen- oder Hochladen-Schlüssel. Null bedeutet Alle Server. Das Löschen der Gruppe deaktiviert den Schlüssel und behält diesen Wert bei |

Zugehörige Konfigurationsschlüssel in der `configurations` Tabelle: `external_api_require_api_key`, `ip_trusted_proxies`, `admin_ip_allowlist`, `external_api_ip_allowlist`, `upload_limits`.

### Tägliche Zusammenfassung Zustellungstabelle {/* #daily-summary-deliveries-table */}

Kanalbezogenes Protokoll für die E-Mail-Zustellung der Tägliche Zusammenfassung. Veraltete Zeilen können einen `ntfy` Kanal aus früheren Versionen enthalten. Jedes geplante Ereignis (oder manuelles Senden) hat höchstens eine Zeile pro Kanal. Gerenderte Payloads werden vor dem Senden gespeichert, sodass Wiederholungsversuche denselben Snapshot beibehalten. Zeilen, die älter als 30 Tage sind, werden gelöscht.

Wenn der Prozess stirbt, nachdem ein Anbieter eine Nachricht akzeptiert hat, aber bevor Erfolgreich aufgezeichnet wurde, kann dieser Kanal erneut versucht werden (at-least-once).

#### Felder {/* #fields-7 */}

| Feld              | Typ             | Beschreibung                                                                 |
|--------------------|------------------|-----------------------------------------------------------------------------|
| `id`               | TEXT PRIMARY KEY | Eindeutige Zustellungs-ID                                                  |
| `occurrence_key`   | TEXT NOT NULL    | Geplanter Schlüssel `scheduled:UTC:{date}:{HH:mm}` oder `manual:{uuid}`             |
| `channel`          | TEXT NOT NULL    | `email` oder `ntfy`                                                           |
| `trigger`          | TEXT NOT NULL    | `scheduled`, `manual` oder `retry`                                           |
| `summary_date`     | TEXT NOT NULL    | Lokales Kalenderdatum für den Snapshot                                        |
| `time_zone`        | TEXT NOT NULL    | IANA-Zeitzone gespeichert                                                         |
| `payload_json`     | TEXT             | Gerenderter Betreff, HTML, Text und NTFY Felder                               |
| `state`            | TEXT NOT NULL    | `pending`, `sending`, `sent` oder `failed`                                   |
| `attempt_count`    | INTEGER          | Zustellversuche                                                           |
| `next_retry_at`    | DATETIME         | Wann ein fehlgeschlagener Kanal erneut beansprucht werden kann                                  |
| `lease_expires_at` | DATETIME         | Lease-Beanspruchung; ein veralteter Lease kann wiederhergestellt werden                                 |
| `error`            | TEXT             | Letzter Fehler, falls vorhanden                                                          |
| `created_at`       | DATETIME         | Zeitstempel der Zeilenerstellung                                                      |
| `updated_at`       | DATETIME         | Zeitstempel der letzten Aktualisierung                                                       |
| `sent_at`          | DATETIME         | Zeitstempel bei Erfolg                                                           |
| `report_kind`      | TEXT NOT NULL    | `full` für die Administrator-Zusammenfassung, `group` für eine Gruppenzusammenfassung          |
| `group_report_id`  | TEXT             | Gruppenbericht, der eine Gruppenzeile erzeugt hat                                     |
| `group_id`         | TEXT             | Gruppen-ID, die bei Erstellung der Gruppenzeile erfasst wurde                           |
| `group_name`       | TEXT             | Gruppenname, der bei Erstellung der Gruppenzeile erfasst wurde                         |
| `scope_json`       | TEXT             | Server-IDs, die in einem Gruppenschnappschuss enthalten sind                                    |
| `audience_fingerprint` | TEXT         | Hash dieser Server-IDs und Empfänger. Ein Wiederholungsversuch stoppt, wenn er nicht mehr übereinstimmt |
| `retry_blocked`    | INTEGER NOT NULL | `1`, wenn eine ausstehende Gruppenwiederholung nicht gesendet werden darf                            |

Ein eindeutiger Index auf `(occurrence_key, channel)` verhindert doppelte Sendungen desselben Ereignisses auf demselben Kanal. Gruppenvorkommensschlüssel hängen `:group:{reportId}` an, sodass ein Gruppenbericht nicht die vollständige Zusammenfassungszeile für dieselbe Minute ersetzt.

`server_groups` speichert die Gruppen-ID, den eindeutigen Namen und `notification_recipients_json` für Sicherung und überfällige E-Mail. Diese Liste ist von den Empfängern der Täglichen Zusammenfassung getrennt. `daily_summary_group_reports` speichert einen Bericht pro Gruppe (`recipients_json`, Aktiviert-Flag und das letzte Ergebnis). `daily_summary_delivery_recipients` speichert jedes Empfängerergebnis für eine Gruppenzustellung. Das Löschen einer Gruppe bereinigt Server- und Benutzerreferenzen, deaktiviert API-Schlüssel zum Lesen und Hochladen, die die Gruppen-ID gespeichert haben, und entfernt die Berichtszeile. Zustellungszeilen bleiben erhalten.

## Sitzungsverwaltung {/* #session-management */}

### Datenbankgestützte Sitzungsspeicherung {/* #database-backed-session-storage */}

Sitzungen werden in der Datenbank mit In-Memory-Fallback gespeichert:
- **Primärer Speicher**: Datenbankgestützte Sitzungstabelle
- **Fallback**: In-Memory-Speicher (Legacy-Unterstützung oder Fehlerfälle)
- **Sitzungs-ID**: Kryptografisch sichere zufällige Zeichenfolge
- **Ablauf**: 90 Tage ab Sitzungserstellung; die Anmeldung startet eine neue Sitzung. Der Start der Produktion und Datenbank wiederherstellen löschen vorhandene Sitzungen.
- **CSRF-Schutz**: Schutz vor Cross-Site Request Forgery
- **Automatische Bereinigung**: Abgelaufen Sitzungen werden automatisch entfernt

### Session API Endpoints {/* #session-api-endpoints */}

- `POST /api/session`: Neue Sitzung erstellen
- `GET /api/session`: Bestehende Sitzung validieren
- `DELETE /api/session`: Sitzung zerstören
- `GET /api/csrf`: CSRF-Token abrufen

## Indexes {/* #indexes */}

Die Datenbank enthält mehrere Indizes für eine optimale Abfrageleistung:

- **Primary Keys**: Alle Tabellen verfügen über Primärschlüssel-Indizes
- **Foreign Keys**: Server-Referenzen in der Sicherung-Tabelle, Benutzer-Referenzen in Sitzungen und Überwachungsprotokoll
- **Query Optimisation**: Indizes auf häufig abgefragten Feldern
- **Date Indexes**: Indizes auf Datumsfeldern für zeitbasierte Abfragen
- **User Indexes**: Benutzername-Index für schnelle Benutzersuchen
- **Session Indexes**: Indizes für Ablaufdatum und user_id für die Sitzungsverwaltung
- **Audit Indexes**: Indizes für Zeitstempel, user_id, Aktion, Kategorie und Status für Überwachungsabfragen
- **API Key Indexes**: Eindeutiger Hash sowie Suchvorgänge für Aktiviert/Bereich zur Authentifizierung

## Relationships {/* #relationships */}

- **Servers → Backups**: Eins-zu-viele-Beziehung
- **Users → Sessions**: Eins-zu-viele-Beziehung (Sitzungen können ohne Benutzer existieren)
- **Users → Audit Log**: Eins-zu-viele-Beziehung (Überwachungseinträge können ohne Benutzer existieren)
- **Users → API Keys**: Eins-zu-viele-Beziehung über `created_by` (Schlüssel bleiben nach dem Löschen des Benutzers erhalten)
- **Backups → Messages**: Eingebettete JSON-Arrays
- **Configurations**: Schlüssel-Wert-Speicher

## Data Types {/* #data-types */}

- **TEXT**: Zeichenfolgendaten, JSON-Arrays
- **INTEGER**: Numerische Daten, Dateizahlen, Größen
- **REAL**: Gleitkommazahlen, Zeitdauern
- **DATETIME**: Zeitstempel-Daten
- **BOOLEAN**: Wahr/Falsch-Werte

## Backup Status Values {/* #backup-status-values */}

- **Success**: Sicherung erfolgreich abgeschlossen
- **Warning**: Sicherung mit Warnungen abgeschlossen
- **Error**: Sicherung mit Fehlern abgeschlossen
- **Fatal**: Sicherung fatal fehlgeschlagen

## Common Queries {/* #common-queries */}

### Get Latest Backup for a Server {/* #get-latest-backup-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC 
LIMIT 1;
```

### Alle Backups für einen Server abrufen {/* #get-all-backups-for-a-server */}

```sql
SELECT * FROM backups 
WHERE server_id = ? 
ORDER BY date DESC;
```

### Get Server Summary {/* #get-server-summary */}

```sql
SELECT 
  s.name,
  s.alias,
  COUNT(b.id) as backup_count,
  MAX(b.date) as last_backup,
  b.status as last_status
FROM servers s
LEFT JOIN backups b ON s.id = b.server_id
GROUP BY s.id;
```

### Get Overall Summary {/* #get-overall-summary */}

```sql
SELECT 
  COUNT(DISTINCT s.id) as total_servers,
  COUNT(b.id) as total_backups_runs,
  COUNT(DISTINCT s.id || ':' || b.backup_name) as total_backups,
  COALESCE(SUM(b.uploaded_size), 0) as total_uploaded_size,
  (
    SELECT COALESCE(SUM(b2.known_file_size), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_storage_used,
  (
    SELECT COALESCE(SUM(b2.size_of_examined_files), 0)
    FROM backups b2
    INNER JOIN (
      SELECT server_id, MAX(date) as max_date
      FROM backups
      GROUP BY server_id
    ) latest ON b2.server_id = latest.server_id AND b2.date = latest.max_date
  ) as total_backuped_size
FROM servers s
LEFT JOIN backups b ON b.server_id = s.id;
```

### Datenbankbereinigung {/* #database-cleanup */}

```sql
-- Delete old backups (older than 30 days)
DELETE FROM backups 
WHERE date < datetime('now', '-30 days');

-- Delete servers with no backups
DELETE FROM servers 
WHERE id NOT IN (SELECT DISTINCT server_id FROM backups);
```

## JSON-zu-Datenbank-Zuordnung {/* #json-to-database-mapping */}

### Zuordnung von API-Request-Body zu Datenbankspalten {/* #api-request-body-to-database-columns-mapping */}

Wann duplicati Sicherungsdaten per HTTP POST sendet, wird die JSON-Struktur den Datenbankspalten zugeordnet:

```json
{
  "Data": {
    "ExaminedFiles": 15399,           // → examined_files
    "OpenedFiles": 1861,              // → opened_files
    "AddedFiles": 1861,               // → added_files
    "SizeOfExaminedFiles": 11086692615, // → size_of_examined_files
    "SizeOfOpenedFiles": 13450481,    // → size_of_opened_files
    "SizeOfAddedFiles": 13450481,     // → size_of_added_files
    "SizeOfModifiedFiles": 0,         // → size_of_modified_files
    "ParsedResult": "Success",        // → status
    "BeginTime": "2025-04-21T23:45:46.9712217Z", // → begin_time and date
    "Duration": "00:00:51.3856057",   // → duration_seconds (calculated)
    "WarningsActualLength": 0,        // → warnings_actual_length
    "ErrorsActualLength": 0           // → errors_actual_length
  },
  "Extra": {
    "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", // → server_id
    "machine-name": "WSJ-SER5",       // → server name
    "backup-name": "WSJ-SER5 Local files", // → backup_name
    "backup-id": "DB-2"               // → backup_id
  }
}
```

**Notiz**: Das Feld `size` in der Sicherungstabelle speichert `SizeOfExaminedFiles` und `uploaded_size` speichert die tatsächliche hochgeladene/übertragene Größe aus dem Sicherungsvorgang.
