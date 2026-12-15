# Backup-Überwachung {/* #backup-monitoring */}

![Backup-Warnungen](../../assets/screen-settings-monitoring.png)

## Server-Filterung {/* #server-filtering */}

**Gruppe anzeigen** erscheint, wenn mindestens eine Gruppe einen Server enthält. Es bietet **Alle Gruppen**, jede Gruppe mit einem sichtbaren Server sowie **Nicht gruppiert**, wenn einige sichtbare Server keiner Gruppe zugeordnet sind. Leere Gruppen werden ausgelassen. Bis dahin bleibt die Seite eine einfache Liste. **Alle Gruppen** zeigt eine einklappbare Kopfzeile für jede Gruppe. Das Einklappen einer Gruppe oder das Ändern des Filters behält ungespeicherte Überwachungsänderungen bei.

Die Serverliste auf dieser Seite kann auch über das Filterfeld gefiltert werden.

Wann die **Tägliche Zusammenfassung** aktiviert ist, wird die Erkennung von überfälligen Elementen fortgesetzt, aber der Versand der E-Mail bei überfälligen Elementen an den Standard-E-Mail-Empfänger wird unterdrückt. Zusätzliche E-Mail-Ziele werden für übereinstimmende Ereignisse weiterhin verwendet (überfällig zählt als Warnung). Siehe [Tägliche Zusammenfassung](daily-summary-settings.md).

**Filterübereinstimmungen:**
- Server-ID
- Server-URL
- Namen der Backup-Jobs

Dies erleichtert das schnelle Auffinden bestimmter Server oder Backups in den Überwachungseinstellungen bei der Verwaltung vieler Systeme.

## Backup-Überwachungseinstellungen konfigurieren {/* #configure-per-backup-monitoring-settings */}

-  **Servername**: Der Name des Servers, dessen Backups auf Überfälligkeit überwacht werden sollen. 
   - Klicken Sie auf <SvgIcon svgFilename="duplicati_logo.svg" height="18"/>, um die Weboberfläche des duplicati-Servers zu öffnen.
   - Klicken Sie auf <IIcon2 icon="lucide:download" height="18"/>, um Backup-Protokolle von diesem Server zu sammeln.
- **Backup-Name**: Der Name des Backups, das auf Überfälligkeit überwacht werden soll.
- **Nächster Lauf**: Der nächste geplante Backup-Zeitpunkt, der grün angezeigt wird, wenn er in der Zukunft liegt, oder rot, wenn er überfällig ist. Wenn Sie mit der Maus über den Wert "Nächster Lauf" fahren, wird ein Tooltip mit dem Zeitstempel des letzten Backups aus der Datenbank angezeigt, formatiert mit vollständigem Datum/Uhrzeit und relativer Zeit.
- **Backup-Überwachung**: Aktivieren oder deaktivieren Sie die Backup-Überwachung für dieses Backup.
- **Erwartetes Backup-Intervall**: Das erwartete Backup-Intervall.
- **Einheit**: Die Einheit des erwarteten Intervalls.
- **Zulässige Tage**: Die zulässigen Wochentage für die Sicherung.

Wenn die Symbole neben dem Servernamen ausgegraut sind, ist der Server nicht in den [Einstellungen → Server-Einstellungen](/user-guide/settings/server-settings) konfiguriert.

:::note
Wenn Sie Backup-Protokolle von einem duplicati-Server sammeln, aktualisiert **duplistatus** automatisch die Backup-Überwachungsintervalle und -konfigurationen.
:::

:::tip
Für optimale Ergebnisse sollten Sie Backup-Protokolle sammeln, nachdem Sie die Konfiguration der Backup-Job-Intervalle auf Ihrem duplicati-Server geändert haben. Dies stellt sicher, dass **duplistatus** mit Ihrer aktuellen Konfiguration synchron bleibt.
:::

## Globale Konfigurationen {/* #global-configurations */}

Diese Einstellungen gelten für alle Backups:

| Einstellung                         | Beschreibung                                                                                                                                                                                                                                                                                                                             |
|:--------------------------------|:----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Backup-Toleranz**            | Die Kulanzzeit (zusätzliche Zeit), die zur erwarteten Backup-Zeit hinzugefügt wird, bevor ein Backup als überfällig markiert wird. Der Standardwert ist **1 Stunde**.                                                                                                                                                                                                             |
| **Backup-Überwachungsintervall** | Wie oft das System auf überfällige Backups prüft. Der Standardwert ist **5 Minuten**.                                                                                                                                                                                                                                                            |
| **Benachrichtigungshäufigkeit**      | Wie oft überfällige Benachrichtigungen gesendet werden sollen: <br/> **Einmalig`: Send **just one** notification when the backup becomes overdue. <br/> `Täglich`: Send **daily** notifications while overdue (default). <br/> `Wöchentlich`: Send **weekly** notifications while overdue. <br/> `Monatlich**: Senden Sie **monatliche** Benachrichtigungen, solange der Status überfällig ist. <br/> Ein fehlgeschlagener Kanal wird protokolliert, und das Häufigkeitsfenster gilt weiterhin, wenn ein anderer Kanal erfolgreich war. Warnungen werden bei jeder Backup-Überwachung nur dann wiederholt, wenn jeder aktivierte Kanal fehlschlägt. |

## Verfügbare Aktionen {/* #available-actions */}

| Schaltfläche                                                              | Beschreibung                                                                                                                           |
|:--------------------------------------------------------------------|:--------------------------------------------------------------------------------------------------------------------------------------|
| <IconButton label="Backup-Überwachungseinstellungen speichern" />              | Speichert die Einstellungen, löscht Timer für alle deaktivierten Backups und führt eine Prüfung auf überfällige Backups durch.                                                |
| <IconButton icon="lucide:import" label="Alle abrufen (#)"/>          | Backup-Protokolle von allen konfigurierten Servern sammeln; in Klammern die Anzahl der Server, von denen gesammelt wird.                                   |
| <IconButton icon="lucide:download" label="CSV herunterladen"/>           | Lädt eine CSV-Datei herunter, die alle Einstellungen zur Backup-Überwachung sowie den "Zeitstempel des letzten Backups (DB)" aus der Datenbank enthält.               |
| <IconButton icon="lucide:refresh-cw" label="Jetzt prüfen"/>            | Führt die Prüfung auf überfällige Backups sofort aus. Dies ist nach dem Ändern von Konfigurationen nützlich. Es löst auch eine Neuberechnung des "Nächsten Laufs" aus. |
| <IconButton icon="lucide:timer-reset" label="Benachrichtigungen zurücksetzen"/> | Setzt die zuletzt gesendete Benachrichtigung über überfällige Backups für alle Sicherungen zurück.                                                                            |
