# Vorlagen {/* #templates */}

**duplistatus** verwendet vier Vorlagen für Benachrichtigungsmeldungen. E-Mail-Inhalte sind in Markdown (Überschriften, Listen, Links und Tabellen) verfasst. NTFY für Erfolg, Warnung/Fehler und Überfällig verwendet denselben Markdown-Inhalt, der mit `Markdown: yes` gesendet wird, damit NTFY-Clients ihn rendern können. Jede GFM-Tabelle lässt ihre Kopfzeile weg und sendet den Inhalt als Nur-Text, da NTFY keine Tabellen rendert. Tägliche Zusammenfassung ist nur für E-Mails verfügbar.

Die Seite enthält eine Auswahl für die **Vorlagensprache**, die das Gebietsschema für Standardvorlagen festlegt. Das Ändern der Sprache aktualisiert das Gebietsschema für neue Standards, ändert jedoch **nicht** den Text vorhandener Vorlagen. Um eine neue Sprache auf Ihre Vorlagen anzuwenden, bearbeiten Sie diese entweder manuell oder verwenden Sie **Diese Vorlage auf Standard zurücksetzen** (für den aktuellen Reiter) oder **Alle auf Standard zurücksetzen** (für alle Vorlagen).

![Benachrichtigungsvorlagen](../../assets/screen-settings-templates.png)

| Vorlage           | Beschreibung                                         |
| :----------------- | :-------------------------------------------------- |
| **Erfolgreich**        | Wird verwendet, wenn Backups erfolgreich abgeschlossen wurden.            |
| **Warnung/Fehler**  | Wird verwendet, wenn Backups mit Warnungen oder Fehlern abgeschlossen wurden. |
| **Überfälliges Backup** | Wird verwendet, wenn Backups überfällig sind.                      |
| **Tägliche Zusammenfassung**  | Markdown-E-Mail-Vorlage für den optionalen täglichen Snapshot. |

<br/>

## Vorlagensprache {/* #template-language */}

Eine Auswahl für die **Vorlagensprache** oben auf der Seite ermöglicht es Ihnen, die Sprache für Standardvorlagen zu wählen (Englisch, Deutsch, Französisch, Spanisch, Portugiesisch, Hindi und vereinfachtes Chinesisch). Das Ändern der Sprache aktualisiert das Gebietsschema für Standards, aber vorhandene angepasste Vorlagen behalten ihren aktuellen Text bei, bis Sie sie aktualisieren oder eine der Zurücksetzen-Schaltflächen verwenden.

<br/>

## Verfügbare Aktionen {/* #available-actions */}

| Schaltfläche                                                              | Beschreibung                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton label="Vorlageneinstellungen speichern" />                      | Speichert die Einstellungen beim Ändern der Vorlage. Die Schaltfläche speichert die aktuell angezeigte Vorlage (Erfolgreich, Warnung/Fehler, Überfälliges Backup oder Tägliche Zusammenfassung). |
| <IconButton icon="lucide:send" label="Testbenachrichtigung senden"/>     | Überprüft die Vorlage nach der Aktualisierung. Die Variablen werden für den Test durch ihre Namen ersetzt. Bei E-Mail-Benachrichtigungen wird der Vorlagentitel zur E-Mail-Betreffzeile. Nicht verfügbar auf dem Reiter Tägliche Zusammenfassung. |
| <IconButton icon="lucide:rotate-ccw" label="Diese Vorlage auf Standard zurücksetzen"/> | Stellt die Standardvorlage für die **ausgewählte Vorlage** (den aktuellen Reiter) wieder her. Denken Sie daran, nach dem Zurücksetzen zu speichern. |
| <IconButton icon="lucide:rotate-ccw" label="Alle auf Standard zurücksetzen"/> | Stellt alle Vorlagen (Erfolgreich, Warnung/Fehler, Überfälliges Backup und Tägliche Zusammenfassung) auf die Standards für die ausgewählte Vorlagensprache zurück. Denken Sie daran, nach dem Zurücksetzen zu speichern. |

<br/>

## Variablen {/* #variables */}

E-Mail-Inhalte sind in Markdown verfasst. Überschriften, Listen, Links und Tabellen werden unterstützt. Platzhalterwerte werden als maskierter Text eingefügt und können kein Markdown oder HTML enthalten. Zuvor eingebettetes rohes HTML in angepassten Vorlagen wird jetzt maskiert. NTFY empfängt dasselbe Markdown, mit Ausnahme von GFM-Tabellen: Die Kopfzeile wird weggelassen und die Inhaltszeilen werden für jedes Spaltenlayout als Nur-Text gesendet.

Die Standardtitel für Erfolgreich, Warnung/Fehler und überfällig enden mit `{server_group}`, und ihre Hauptteile verwenden denselben Markdown-Stil wie die Tägliche Zusammenfassung: eine Überschrift, fettgedruckte Werte und eine Übersichtstabelle, die eine Zeile für die Servergruppe enthält. Unveränderte gespeicherte Standardeinstellungen werden beim Laden aktualisiert; angepasste Vorlagen bleiben erhalten.

Alle Vorlagen für Erfolgreich, Warnung/Fehler und Überfällig unterstützen Variablen, die durch tatsächliche Werte ersetzt werden. Die folgende Tabelle zeigt die verfügbaren Variablen:

| Variable               | Beschreibung                                     | Verfügbar in     |
|:-----------------------|:------------------------------------------------|:-----------------|
| `{server_name}`        | Name des Servers.                             | Erfolgreich, Warnung, Überfällig |
| `{server_alias}`       | Alias des Servers.                            | Erfolgreich, Warnung, Überfällig |
| `{server_note}`        | Notiz für den Server.                            | Erfolgreich, Warnung, überfällig |
| `{server_group}`       | Name der Servergruppe. `-` wenn keine Gruppe einen Server enthält oder wenn der Server nicht gruppiert ist. | Erfolgreich, Warnung, überfällig |
| `{server_url}`         | URL des duplicati-Servers für die Webkonfiguration   | Erfolgreich, Warnung, überfällig |
| `{backup_name}`        | Name des Backups.                             | Erfolgreich, Warnung, überfällig |
| `{status}`             | Backup-Status (Erfolgreich, Warnung, Fehler, Fatal). | Erfolgreich, Warnung |
| `{backup_date}`        | Datum und Zeit der Sicherung.                    | Erfolgreich, Warnung |
| `{duration}`           | Dauer der Sicherung.                         | Erfolgreich, Warnung |
| `{uploaded_size}`      | Menge der hochgeladenen Daten.                        | Erfolgreich, Warnung |
| `{storage_size}`       | Informationen zur Speichernutzung.                      | Erfolgreich, Warnung |
| `{available_versions}` | Anzahl der verfügbaren Backup-Versionen.            | Erfolgreich, Warnung |
| `{file_count}`         | Anzahl der verarbeiteten Dateien.                      | Erfolgreich, Warnung |
| `{file_size}`          | Gesamtgröße der gesicherten Dateien.                  | Erfolgreich, Warnung |
| `{messages_count}`     | Anzahl der Nachrichten.                             | Erfolgreich, Warnung |
| `{warnings_count}`     | Anzahl der Warnungen.                             | Erfolgreich, Warnung |
| `{errors_count}`       | Anzahl der Fehler.                               | Erfolgreich, Warnung |
| `{log_text}`           | Nur Warn- und Fehlerprotokollzeilen (keine vollständigen Informationsprotokolle). NTFY verwendet eine kurze Zusammenfassung und kürzt diese möglicherweise. | Erfolgreich, Warnung |
| `{last_backup_date}`   | Datum der letzten Sicherung.                        | überfällig          |
| `{last_elapsed}`       | Zeit seit der letzten Sicherung.             | überfällig          |
| `{expected_date}`      | Erwartetes Backup-Datum.                           | überfällig          |
| `{expected_elapsed}`   | Zeit seit dem erwarteten Datum.           | überfällig          |
| `{backup_interval}`    | Intervall-Zeichenfolge (z. B. "1D", "2W", "1M").       | überfällig          |
| `{overdue_tolerance}`  | Einstellung für die Toleranz bei überfälligen Aufträgen.                      | Überfällig          |

Vorlagen für die Tägliche Zusammenfassung verwenden einen anderen Satz an Variablen für den Snapshot des aktuellen Status:

| Variable | Beschreibung |
|:---------|:------------|
| `{summary_date}` | Lokales Kalenderdatum des Snapshots |
| `{generated_at}` | Zeitpunkt der Snapshot-Erstellung |
| `{time_zone}` | IANA-Zeitzone gespeichert |
| `{server_group}` | Name der Servergruppe. `-` es sei denn, jeder Server im Snapshot gehört zur selben benannten Gruppe. |
| `{server_count}` / `{job_count}` | Server und bekannte Aufträge |
| `{success_count}` / `{warning_count}` / `{error_count}` / `{fatal_count}` / `{unknown_count}` / `{no_report_count}` | Sich gegenseitig ausschließende Status-Buckets |
| `{overdue_count}` | Überfällige Aufträge (orthogonal zum Status; können sich mit den obigen Buckets überschneiden) |
| `{problem_table}` / `{all_jobs_table}` | Generierte Tabellen der Aufträge, die Aufmerksamkeit erfordern, sowie Alle Aufträge. Spalten: Server, Sicherung, Überfällig, Letzter Status, Letztes Ergebnis, Dauer, Warnungen, Fehler, Hochgeladen. |
| `{duplistatus_link}` | Link zum duplistatus-Dashboard (wird weggelassen, wenn keine öffentliche URL konfiguriert ist). Bevorzugen Sie dies gegenüber manuell erstellten Markdown-Links. |
| `{duplistatus_url}` | Gleiche URL als Nur-Text (leer, wenn keine öffentliche URL konfiguriert ist). |
| `{latest_uploaded_size}` / `{latest_source_size}` / `{latest_storage_size}` / `{latest_file_count}` / `{total_warnings}` / `{total_errors}` | Summen der letzten Ergebnisse |

Der Standard-Betreff für die E-Mail zur Täglichen Zusammenfassung lautet:

```text
Daily Backup Summary — {summary_date} — ✅ {success_count} Success, ⚠️ {warning_count} Warning, 🕑 {overdue_count} Overdue, 🛑 {error_count} Error, ❌ {fatal_count} Fatal
```

Unveränderte gespeicherte Standard-Betreffzeilen werden auf dieses Format aktualisiert. Angepasste Betreffzeilen bleiben unverändert. `{unknown_count}` und `{no_report_count}` verbleiben im E-Mail-Text, nicht im Standard-Betreff.

Die Überschrift des Hauptteils und die Übersichtstabelle der standardmäßigen Täglichen Zusammenfassung enthalten `{server_group}`. Unveränderte gespeicherte Standard-Hauptteile werden auf dieses Format aktualisiert; angepasste Hauptteile bleiben erhalten.

Verwenden Sie **Vorschau**, um den E-Mail-Betreff, das HTML und den Nur-Text darzustellen, ohne die Nachricht zu senden. Vorschauen für Erfolgreich, Warnung/Fehler und überfällig enthalten zudem die NTFY-Markdown-Nutzlast. Die Vorschau öffnet sich in einem Dialogfeld. Die Schaltflächen für E-Mail-HTML / Nur-Text / NTFY befinden sich über dem Betreff. E-Mail-HTML folgt dem aktuellen hellen oder dunklen Design. Tabellen im Nur-Text-Format füllen jede Spalte entsprechend der Anzeigebreite auf, sodass Emojis und andere breite Zeichen in einer monospaced-Ansicht ausgerichtet bleiben.
