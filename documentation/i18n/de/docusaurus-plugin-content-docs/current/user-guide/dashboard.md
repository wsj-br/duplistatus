# Übersicht {/* #dashboard */}

## Zusammenfassung der Übersicht {/* #dashboard-summary */}

Dieser Bereich zeigt aggregierte Statistiken für die Server an, die der angemeldete Benutzer sehen kann. Ein Administrator sieht jeden Server. Ein Nicht-Administrator sieht jeden Server, es sei denn, ein Administrator schränkt dieses Konto unter [Benutzer](settings/user-management-settings.md#server-visibility) ein. Ein Gruppenfilter schränkt die Summen, Karten, Tabellen und Diagramme weiter auf diese Gruppe ein.

Wenn noch keine Server registriert sind, zeigt das Dashboard **Keine Server gefunden** mit Anweisungen an, **Einstellungen → Server** zu öffnen und auf [**Neuen Server einrichten**](settings/server-settings.md#set-up-new-server) zu klicken oder **Backup-Protokolle sammeln** in der Symbolleiste klicken. **Servereinstellungen öffnen** führt zu Einstellungen → Server.

![Dashboard summary - overview](../assets/screen-dashboard-summary.png)
![Dashboard summary - table](../assets/screen-dashboard-summary-table.png)

- **Server gesamt**: Die Anzahl der überwachten Server.
- **Backup-Jobs gesamt**: Die Gesamtzahl der für alle Server konfigurierten Backup-Jobs (Typen).
- **Backup-Läufe gesamt**: Die Gesamtzahl der Backup-Protokolle von Läufen, die für alle Server empfangen oder erfasst wurden.
- **Gesamtgröße der Backups**: Die kombinierte Größe aller Quelldaten, basierend auf den zuletzt empfangenen Backup-Protokollen.
- **Gesamtspeicherplatz belegt**: Der gesamte Speicherplatz, der von Backups am Backup-Ziel (z. B. Cloud-Speicher, FTP-Server, lokales Laufwerk) belegt wird, basierend auf den neuesten Backup-Protokollen.
- **Gesamtgröße hochgeladen**: Die gesamte Datenmenge, die vom duplicati-Server zum Ziel hochgeladen wurde (z. B. lokaler Speicher, FTP, Cloud-Anbieter).
- **Überfällige Backups** (Tabelle): Die Anzahl der überfälligen Backups. Siehe [Backup-Benachrichtigungen](settings/backup-notifications-settings.md).
- **Layout-Umschalter**: Wechselt zwischen dem Karten-Layout (Standard) und dem Tabellen-Layout.

Diese Titel behalten **Gesamt** bei, wenn **Alle sichtbaren Server** ausgewählt ist, einschließlich der Fälle, in denen der Gruppenfilter ausgeblendet ist, weil keine Gruppe einen Server enthält. Wenn eine Gruppe oder **Nicht gruppiert** ausgewählt ist, wird **Gesamt** durch diesen Namen ersetzt, zum Beispiel **Büro-Server** und **Büro-Sicherungsaufträge**. Ein Konto, das auf eine Gruppe beschränkt ist, verwendet den Namen dieser Gruppe. **Überfällige Backups** bleibt unverändert.

:::tip Sehen Sie doppelte Server?
Wenn derselbe Server mehr als einmal in der Übersicht erscheint, verwenden Sie [Einstellungen → Datenbankwartung → Doppelte Server zusammenführen](settings/database-maintenance.md#merge-duplicate-servers), um sie zusammenzuführen. Duplikate können auftreten, wenn Sie duplicati neu installieren oder aktualisieren, da sich die `machine_id` des Servers ändern kann und **duplistatus** ihn dann als neuen Server behandelt.
:::

## Server-Filterung {/* #server-filtering */}

Sie können die in der Übersicht angezeigten Server und Backups mithilfe des Suchfelds in der Anwendungs-Symbolleiste filtern. Klicken Sie auf das Filtersymbol <IconButton icon="lucide:search" />, um das Suchfeld anzuzeigen. Daneben erscheint **Gruppe**, wenn mindestens eine Gruppe einen Server enthält. Dies beschränkt die Übersicht auf **Alle sichtbaren Server**, eine [Servergruppe](settings/server-settings.md#server-groups), die einen Server enthält, oder **Nicht gruppiert**, wenn einige Server keiner Gruppe angehören. Leere Gruppen werden ausgelassen. Die Auswahl bleibt in der Seitenadresse erhalten und aktualisiert die Karten, Tabellen, Summen und Diagramme sofort; sie bleibt auch nach dem Aktualisieren und dem Wechsel zwischen Karten und Tabelle bestehen. Die Suche schränkt die Server innerhalb dieser Gruppe weiter ein. Summen und Diagramme folgen demselben Bereich. Eine Gruppe, die fehlt oder nicht sichtbar ist, zeigt einen Hinweis auf Nichtverfügbarkeit und **Filter löschen** an; sie greift nicht auf alle Server zurück. Ein Konto, das auf eine Gruppe beschränkt ist, sieht diese Gruppe als Bezeichnung anstelle des Auswahlmenüs.

**Filterübereinstimmungen:**
- Server-ID
- Server-URL
- Namen der Backup-Jobs

**Bereich:**
- Filtert sowohl die Karten- als auch die Tabellenansicht in der Übersicht
- Der Sitzungsstatus wird über den Dashboard Server Filter Provider beibehalten
- Wird beim Aktualisieren oder Verlassen der Übersicht gelöscht

Dies erleichtert das schnelle Auffinden bestimmter Server oder Backups unter vielen überwachten Systemen.

## Karten-Layout {/* #cards-layout */}

Das Karten-Layout zeigt den Status des zuletzt empfangenen Backup-Protokolls für jedes Backup an.

![Karten-Layout](../assets/duplistatus_dash-cards.svg)

- **Servername**: Name des duplicati-Servers (oder der Alias)
  - Wenn Sie mit der Maus über den **Servername** fahren, werden der Servername und die Notiz angezeigt
- **Gesamtstatus**: Der Status des Servers. Überfällige Backups werden mit einem **Warnung**-Status angezeigt
- **Gruppe**: Eine kleine Kennzeichnung links neben der Version, die den Gruppennamen des Servers anzeigt. Server ohne Gruppe haben keine Kennzeichnung. Die Kennzeichnung ist ausgeblendet, wenn keine Gruppe einen Server enthält, und kann in den [Anzeigeeinstellungen](settings/display-settings.md) deaktiviert werden.
- **Version**: Die duplicati-Version aus dem neuesten Backup-Protokoll, links neben der Statusanzeige. Siehe [Version](#duplicati-server-version).
- **Zusammenfassende Informationen**: Die konsolidierte Anzahl der Dateien, die Größe und der Speicherplatz, der für alle Sicherungen dieses Servers verwendet wird. Zeigt auch die verstrichene Zeit der zuletzt empfangenen Sicherung an (bewegen Sie den Mauszeiger darüber, um den Zeitstempel anzuzeigen).
- **Liste der Sicherungen**: Eine Tabelle mit allen für diesen Server konfigurierten Sicherungen mit 3 Spalten:
  - **Backup-Name**: Name des Backups auf dem duplicati-Server.
  - **Statusverlauf**: Status der letzten 10 empfangenen Sicherungen.
  - **Letztes Backup**: Die verstrichene Zeit seit dem aktuellen Zeitpunkt des letzten empfangenen Protokolls. Ein Warnsymbol wird angezeigt, wenn die Sicherung überfällig ist.
    - Die Zeit wird im abgekürzten Format angezeigt: `m` für Minuten, `h` für Stunden, `d` für Tage, `w` für Wochen, `mo` für Monate, `y` für Jahre.

Die Reihenfolge der Karten folgt der **Sortierreihenfolge der Karten** in [Anzeigeeinstellungen](settings/display-settings.md). Wenn **Zuerst nach Gruppe** aktiviert ist, bleiben die Karten in der Reihenfolge der Gruppennamen, wobei nicht gruppierte Server zuletzt stehen; diese Sortierung gilt innerhalb jeder Gruppe. Wenn sie deaktiviert ist, gilt die Sortierung für die gesamte Kartenliste.

Die Panel-Ansicht bietet zwei Informationsanzeigen, die durch Klicken auf die Schaltfläche oben rechts im Seitenbereich zugänglich sind:

- Status: Zeigt Statistiken der Sicherungsaufträge pro Status an, mit einer Liste der überfälligen Sicherungen und Sicherungsaufträge mit Warnungen/Fehlern. Wenn eine Gruppe oder **Nicht gruppiert** ausgewählt ist, lauten die Überschriften **Erfolgreich in _Gruppenname_**, **Überfällige Backups in _Gruppenname_** und **Warnungen/Fehler in _Gruppenname_**. Ein auf eine Gruppe beschränktes Konto sieht den Namen dieser Gruppe in diesen Überschriften.

![Status-Panel](../assets/screen-overview-side-status.png)

- Metriken: Anzeigen von Diagrammen mit Dauer, Dateigröße und Speichergröße über die Zeit. Wenn kein einzelner Server ausgewählt ist, lautet die Beschriftung **Alle Server** für alle sichtbaren Server oder enthält den Gruppennamen, zum Beispiel **Alle Server in Office** oder **Alle Server in Nicht gruppiert**. Benutzer, die auf eine Gruppe beschränkt sind, sehen den Namen dieser Gruppe. Das Tabellenlayout verwendet dieselbe Beschriftung unter der Serverliste.

![Diagramm-Panel](../assets/screen-overview-side-charts.png)

### Backup-Details {/* #backup-details */}

Wenn Sie den Mauszeiger über eine Sicherung in der Liste bewegen, werden Details zum letzten empfangenen Sicherungsprotokoll und Informationen zur Überfälligkeit angezeigt.

![Details zu Überfälligkeit](../assets/screen-backup-tooltip.png)

- **Servername : Backup**: Der Name oder Alias des duplicati-Servers und der Sicherung; zeigt auch den Servernamen und die Notiz an.
  - Der Alias und die Notiz können unter [Einstellungen → Server-Einstellungen](settings/server-settings.md) konfiguriert werden.
- **Benachrichtigung**: Ein Symbol, das die [konfigurierte Benachrichtigung](#notifications-icons)-Einstellung für neue Sicherungsprotokolle anzeigt.
- **Datum**: Der Zeitstempel der Sicherung und die verstrichene Zeit seit der letzten Bildschirmaktualisierung.
- **Status**: Der Status der letzten empfangenen Sicherung (Erfolgreich, Warnung, Fehler, Fatal).
- **Dauer, Dateianzahl, Dateigröße, Speichergröße, Hochgeladene Größe**: Werte, wie sie vom duplicati-Server gemeldet werden.
- **Verfügbare Versionen**: Die Anzahl der Sicherungsversionen, die zum Zeitpunkt der Sicherung auf dem Sicherungsziel gespeichert waren.

Wenn diese Sicherung überfällig ist, zeigt das Tooltip zusätzlich:

- **Erwartetes Backup**: Der Zeitpunkt, zu dem die Sicherung erwartet wurde, einschließlich der konfigurierten Kulanzzeit (zusätzliche Zeit, die gewährt wird, bevor eine Sicherung als überfällig markiert wird).

Sie können auch auf die Schaltflächen unten klicken, um [Einstellungen → Backup-Benachrichtigungen](settings/backup-notifications-settings.md) zu öffnen, um Überwachungseinstellungen zu konfigurieren, oder um die Weboberfläche des duplicati-Servers zu öffnen.

## Tabellenlayout {/* #table-layout */}

Das Tabellenlayout listet die zuletzt empfangenen Sicherungsprotokolle für alle Server und Sicherungen auf.

Wenn **Alle sichtbaren Server** ausgewählt ist und mindestens eine Gruppe einen Server enthält, befinden sich diese Zeilen unter einklappbaren Gruppenüberschriften. Der Gruppenname ist fett und grün gedruckt, mit der Anzahl der sichtbaren Server daneben. Servernamen in einer geöffneten Gruppe sind eingerückt, und **Nicht gruppiert** steht an letzter Stelle. Die Auswahl einer Gruppe oder von **Nicht gruppiert** in der Symbolleiste kehrt zu einer flachen Liste zurück. Das Sortieren einer Spalte ordnet die Zeilen innerhalb jeder geöffneten Gruppe und hält die Gruppen zusammen. Welche Gruppen eingeklappt sind, wird für den angemeldeten Benutzer gespeichert.

![Dashboard-Tabellenmodus](../assets/screen-main-dashboard-table-mode.png)

- **Servername**: Der Name des duplicati-Servers (oder Alias)
  - Unter dem Namen befindet sich die Notiz zum Server
- **Backup-Name**: Der Name der Sicherung auf dem duplicati-Server.
- **Version**: Die duplicati-Version aus dem letzten Sicherungsprotokoll für diesen Sicherungsjob. Siehe [Duplicati Server Version](#duplicati-server-version).
- **Verfügbare Versionen**: Die Anzahl der auf dem Sicherungsziel gespeicherten Sicherungsversionen. Wenn das Symbol ausgegraut ist, wurden keine detaillierten Informationen im Protokoll empfangen. Siehe die [duplicati-Konfiguration-Anweisungen](../installation/duplicati-server-configuration.md) für Details.
- **Anzahl Backups**: Die Anzahl der vom duplicati-Server gemeldeten Backups.
- **Datum letztes Backup**: Der Zeitstempel des letzten empfangenen Backup-Protokolls und die verstrichene Zeit seit der letzten Bildschirmaktualisierung.
- **Status letztes Backup**: Der Status des letzten empfangenen Backups (Erfolgreich, Warnung, Fehler, Fatal).
- **Dauer**: Die Dauer des Backups in HH:MM:SS.
- **Warnungen/Fehler**: Die Anzahl der im Backup-Protokoll gemeldeten Warnungen und Fehler, angezeigt als `warnings/errors` (zum Beispiel `0/0`).
- **Einstellungen**:
  - **Benachrichtigungen**: Ein Symbol, das die konfigurierte Benachrichtigungseinstellung für neue Backup-Protokolle anzeigt.
  - **duplicati-Konfiguration**: Eine Schaltfläche zum Öffnen der Weboberfläche des duplicati-Servers

Sie können die [Anzeigeeinstellungen](settings/display-settings.md) verwenden, um die Tabellengröße und andere Konfigurationen anzupassen.

Die Metriken-Diagramme unter der Tabelle verwenden dieselbe Beschriftung wie die Seitenleiste der Karten.

### Benachrichtigungen-Symbole {/* #notifications-icons */}

| Symbol                                                                                                                             | Benachrichtigungsoption | Beschreibung                                                                                        |
|------------------------------------------------------------------------------------------------------------------------------------|---------------------|-----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:message-square-off" style={{border: 'none', padding: 0, color: '#9ca3af', background: 'transparent'}} />  | Aus                 | Es werden keine Benachrichtigungen gesendet, wenn eine neue Sicherung empfangen wird.                |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> | Alle                | Benachrichtigungen werden für jede neue Sicherung gesendet, unabhängig von ihrem Status.             |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#fbbf24', background: 'transparent'}} /> | Warnungen           | Benachrichtigungen werden nur für Sicherungen mit dem Status Warnung, Unbekannt, Fehler oder Fatal gesendet. |
| <IconButton icon="lucide:message-square-more" style={{border: 'none', padding: 0, color: '#f87171', background: 'transparent'}} /> | Fehler              | Benachrichtigungen werden nur für Sicherungen mit dem Status Fehler oder Fatal gesendet.            |

:::note
Diese Benachrichtigungseinstellung gilt nur, wenn **duplistatus** ein neues Backup-Protokoll von einem duplicati-Server empfängt. Benachrichtigungen bei Überfälligkeit werden separat konfiguriert und unabhängig von dieser Einstellung gesendet.
:::

### Details zu Überfälligkeit {/* #overdue-details */}

Das Bewegen des Mauszeigers über das Symbol für die Überfälligkeitswarnung zeigt Details zum überfälligen Backup an.

![Details zu Überfälligkeit](../assets/screen-overdue-backup-hover-card.png)

- **Prüfen**: Wann die letzte Überfälligkeitsprüfung durchgeführt wurde. Konfigurieren Sie die Häufigkeit in den [Backup-Benachrichtigungen Einstellungen](settings/backup-notifications-settings.md).
- **Letztes Backup**: Wann das letzte Backup-Protokoll empfangen wurde.
- **Überfälliges Backup**: Der Zeitpunkt, zu dem das Backup erwartet wurde, einschließlich der konfigurierten Karenzzeit (zusätzliche Zeit, die gewährt wird, bevor es als überfällig markiert wird).
- **Gesendet**: Wann die letzte Benachrichtigung über die Überfälligkeit gesendet wurde.

## duplicati Server Version {/* #duplicati-server-version */}

Das Dashboard zeigt die duplicati-Version an, die im letzten Backup-Protokoll für jeden Server (Kartenansicht) oder Backup-Job (Tabellenansicht) gemeldet wurde.

- **Wo es erscheint**: Links neben der Statusanzeige auf Karten und in der Spalte **Version** in der Tabelle (nach **Überfällig / Nächster Lauf**). Sie können das Karten-Badge über die [Anzeigeeinstellungen](settings/display-settings.md) oder [duplicati-Versionen](settings/duplicati-versions.md) ausblenden. Die Tabellenspalte bleibt immer sichtbar.
- **Farbe**: Grauer Text bedeutet, dass die Version mit der neuesten Version für diesen Kanal übereinstimmt (oder der Vergleich nicht verfügbar ist). Gelbe Warnfarbe bedeutet, dass die Version älter ist als die neueste Version für diesen Kanal.
- **Tooltip**: Bewegen Sie den Mauszeiger über die Versionsnummer oder klicken Sie darauf, um den Update-Kanal (`stable`, `beta`, `experimental` oder `canary`), die Serverversion und die neueste verfügbare Version für diesen Kanal zu sehen.

**duplistatus** vergleicht die Version aus dem Sicherungsprotokoll mit den neuesten auf GitHub veröffentlichten duplicati-Releases. Administratoren können die zwischengespeicherten Kanalversionen einsehen sowie das Prüfintervall und die Startzeit unter [Einstellungen → duplicati-Versionen](settings/duplicati-versions.md) konfigurieren. Der Cache wird beim Start ebenfalls aktualisiert, wenn er älter als das ausgewählte Intervall ist. Erfolgreiche und fehlgeschlagene GitHub-Aktualisierungen werden im [Überwachungsprotokoll](settings/audit-logs-viewer.md) als `duplicati_version_refresh` aufgezeichnet (gestartet durch `startup`, `cron` oder `manual`).

:::important
**duplistatus** fragt den duplicati-Server nicht nach der aktuell ausgeführten Version ab. Es verwendet die Version, die im letzten empfangenen oder [erfassten](collect-backup-logs.md) Sicherungsprotokoll gespeichert ist. Nachdem Sie duplicati aktualisiert haben, zeigt das Dashboard weiterhin die vorherige Version an, bis ein neues Sicherungsprotokoll eingeht.
:::

### Verfügbare Backup-Versionen {/* #available-backup-versions */}

Ein Klick auf das blaue Uhr-Symbol öffnet eine Liste der verfügbaren Backup-Versionen zum Zeitpunkt der Sicherung, wie vom duplicati-Server gemeldet.

![Verfügbare Versionen](../assets/screen-available-backups-modal.png)

- **Backup-Details**: Zeigt den Servernamen und Alias, die Server-Notiz, den Backup-Name und wann die Sicherung ausgeführt wurde.
- **Version Details**: Zeigt die Versionsnummer, das Erstellungsdatum und das Alter.

:::note
Wenn das Symbol ausgegraut ist, bedeutet dies, dass in den Nachrichtenprotokollen keine detaillierten Informationen empfangen wurden.
Weitere Informationen finden Sie in den [duplicati-Konfiguration Anweisungen](../installation/duplicati-server-configuration.md).
:::
