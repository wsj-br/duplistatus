# Backup-Benachrichtigungen {/* #backup-notifications */}

Verwenden Sie diese Einstellungen, um Benachrichtigungen zu senden, wenn ein [neues Backup-Protokoll empfangen wird](../../installation/duplicati-server-configuration.md).

![Backup-Warnungen](../../assets/screen-settings-notifications.png)

Die Tabelle für Backup-Benachrichtigungen ist nach Servern organisiert. Das Anzeigeformat hängt davon ab, wie viele Backups ein Server hat:
- **Mehrere Backups**: Zeigt eine Server-Kopfzeile mit einzelnen Backup-Zeilen darunter an. Klicken Sie auf die Server-Kopfzeile, um die Backup-Liste ein- oder auszuklappen.
- **Einzelnes Backup**: Zeigt eine **zusammengeführte Zeile** mit einem blauen linken Rand an, die Folgendes enthält:
  - **Servername : Backup-Name**, wenn kein Server-Alias konfiguriert ist, oder
  - **Server-Alias (Servername) : Backup-Name**, wenn einer konfiguriert ist.

Diese Seite verfügt über eine automatische Speicherfunktion. Alle von Ihnen vorgenommenen Änderungen werden automatisch gespeichert.

Wenn **Tägliche Zusammenfassung** aktiviert ist, werden E-Mails an den Standard-E-Mail-Empfänger unterdrückt. Zusätzliche E-Mail-Ziele auf dieser Seite erhalten weiterhin entsprechende Ereignisse. Die Einstellungen auf dieser Seite bleiben erhalten und werden wieder aktiv, wenn die Tägliche Zusammenfassung deaktiviert wird. Siehe [Tägliche Zusammenfassung](daily-summary-settings.md).

<br/>

## Filter {/* #filter */}

**Gruppe anzeigen** erscheint, wenn mindestens eine Gruppe einen Server enthält. Es beschränkt die Tabelle auf **Alle Gruppen**, eine Gruppe, die einen sichtbaren Server enthält, oder **Nicht gruppiert**, wenn einige sichtbare Server keiner Gruppe angehören. Leere Gruppen werden ausgelassen. Eine Änderung wirkt sich nur darauf aus, welche Zeilen sichtbar sind. Änderungen, die Sie noch nicht gespeichert haben, bleiben bestehen, und das Speichern entfernt keine Einstellungen für ausgeblendete Zeilen.

Verwenden Sie das Feld **Nach Servername filtern**, um Backups nach Servername oder Alias zu finden.

Administratoren können **Gruppenempfänger verwalten** öffnen, um die unter [Servergruppen](server-groups-settings.md#group-actions) gespeicherten Adressen zu bearbeiten. Diese Adressen werden zu berechtigten Sicherungs- und überfälligen E-Mails hinzugefügt, ohne eine weitere Kopie für Adressen zu erstellen, die den Alarm bereits erhalten. Empfänger auf dieser Seite bleiben bestehen.

<br/>

## Backup-spezifische Benachrichtigungseinstellungen konfigurieren {/* #configure-per-backup-notification-settings */}

| Einstellung                       | Beschreibung                                               | Standardwert |
| :---------------------------- | :-------------------------------------------------------- | :------------ |
| **Benachrichtigungsereignisse**       | Konfigurieren Sie, wann Benachrichtigungen für neue Backup-Protokolle gesendet werden sollen. | **Warnungen**    |
| **NTFY**                      | Aktivieren oder deaktivieren Sie NTFY-Benachrichtigungen für dieses Backup.     | **Aktiviert**     |
| **E-Mail**                     | Aktivieren oder deaktivieren Sie E-Mail-Benachrichtigungen für dieses Backup.    | **Aktiviert**    |

**Optionen für Benachrichtigungsereignisse:**

- **Alle**: Senden Sie Benachrichtigungen für alle Backup-Ereignisse.
- **Warnungen**: Senden Sie Benachrichtigungen nur für Warnungen und Fehler (Standard).
- **Fehler**: Senden Sie Benachrichtigungen nur für Fehler.
- **Aus**: Deaktivieren Sie Benachrichtigungen für neue Backup-Protokolle für dieses Backup.

<br/>

## Zusätzliche Ziele {/* #additional-destinations */}

Zusätzliche Benachrichtigungsziele ermöglichen es Ihnen, Benachrichtigungen an bestimmte E-Mail-Adressen oder NTFY-Themen zu senden, die über die globalen Einstellungen hinausgehen. Das System verwendet ein hierarchisches Vererbungsmodell, bei dem Backups Standardeinstellungen von ihrem Server erben oder diese mit Backup-spezifischen Werten überschreiben können.

Die Konfiguration zusätzlicher Ziele wird durch kontextbezogene Symbole neben Server- und Backup-Namen angezeigt:

- **Server-Symbol** <IconButton icon="lucide:settings-2" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />: Erscheint neben Servernamen, wenn standardmäßige zusätzliche Ziele auf Serverebene konfiguriert sind.

- **Backup-Symbol** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#60a5fa', background: 'transparent'}} /> (blau): Erscheint neben Backup-Namen, wenn benutzerdefinierte zusätzliche Ziele konfiguriert sind (und die Server-Standards überschreiben).

- **Backup-Symbol** <IconButton icon="lucide:external-link" style={{border: 'none', padding: 0, color: '#64748b', background: 'transparent'}} /> (grau): Erscheint neben Backup-Namen, wenn das Backup zusätzliche Ziele von den Server-Standards erbt.

Wenn kein Symbol angezeigt wird, sind für den Server oder die Sicherung keine Zusätzlichen Ziele konfiguriert.

![Zusätzliche Ziele auf Serverebene](../../assets/screen-settings-notifications-server.png)

### Server-Standard {/* #server-level-defaults */}

Sie können auf Serverebene Standardmäßige zusätzliche Ziele für diesen Server konfigurieren, die alle Sicherungen auf diesem Server automatisch erben.

1. Navigieren Sie zu [Einstellungen → Backup-Benachrichtigungen](backup-notifications-settings.md).
2. Die Tabelle ist nach Server gruppiert, wobei separate Server-Kopfzeilen den Servernamen, Alias und die Anzahl Backups anzeigen.
   - **Notiz**: Bei Servern mit nur einem Backup wird anstelle einer separaten Server-Kopfzeile eine zusammengeführte Zeile angezeigt. Standardeinstellungen auf Serverebene können nicht direkt über zusammengeführte Zeilen konfiguriert werden. Wenn Sie Server-Standards für einen Server mit nur einem Backup konfigurieren müssen, können Sie dies tun, indem Sie vorübergehend ein weiteres Backup zu diesem Server hinzufügen, oder die Zusätzliche Ziele des Backups erben automatisch alle vorhandenen Server-Standards.
3. Klicken Sie auf eine beliebige Stelle in einer Serverzeile, um den Bereich **Standardmäßige zusätzliche Ziele für diesen Server** zu erweitern.
4. Konfigurieren Sie die folgenden Standardeinstellungen:
   - **Benachrichtigungsereignis**: Wählen Sie aus, welche Ereignisse Benachrichtigungen an die zusätzlichen Ziele auslösen (**Alle**, **Warnungen**, **Fehler** oder **Aus**).
   - **Zusätzliche E-Mails**: Geben Sie eine oder mehrere E-Mail-Adressen (durch Kommas getrennt) ein, die Benachrichtigungen für alle Backups auf diesem Server erhalten sollen. Klicken Sie auf die Schaltfläche mit dem Symbol <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />, um eine Test-E-Mail an die Adressen im Feld zu senden.
   - **Zusätzliches NTFY-Thema**: Geben Sie einen benutzerdefinierten NTFY-Thema-Namen ein, unter dem Benachrichtigungen für alle Backups auf diesem Server veröffentlicht werden. Klicken Sie auf die Schaltfläche mit dem Symbol <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />, um eine Test-Benachrichtigung an das Thema zu senden, oder klicken Sie auf die Schaltfläche mit dem Symbol <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />, um einen QR-Code für das Thema anzuzeigen, um Ihr Gerät konfigurieren zu können, damit es Benachrichtigungen empfängt.

**Verwaltung der Server-Standard:**

- **Mit allen synchronisieren**: Löscht alle Backup-Überschreibungen, sodass alle Sicherungen von den Server-Standards erben.
- **Alle löschen**: Löscht alle Zusätzliche Ziele sowohl aus den Server-Standards als auch aus allen Sicherungen, während die Vererbungsstruktur beibehalten wird.

### Konfiguration pro Backup {/* #per-backup-configuration */}

Einzelne Sicherungen erben automatisch die Server-Standards, Sie können diese jedoch für bestimmte Sicherungsaufträge überschreiben.

1. Klicken Sie auf eine beliebige Stelle in einer Backup-Zeile, um deren Bereich **Zusätzliche Ziele** zu erweitern.
2. Konfigurieren Sie die folgenden Einstellungen:
   - **Benachrichtigungsereignis**: Wählen Sie aus, welche Ereignisse Benachrichtigungen an die zusätzlichen Ziele auslösen (**Alle**, **Warnungen**, **Fehler** oder **Aus**).
   - **Zusätzliche E-Mails**: Geben Sie eine oder mehrere E-Mail-Adressen (durch Kommas getrennt) ein, die zusätzlich zum globalen Empfänger Benachrichtigungen erhalten sollen. Klicken Sie auf die Schaltfläche mit dem Symbol <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />, um eine Test-E-Mail an die Adressen im Feld zu senden.
   - **Zusätzliches NTFY-Thema**: Geben Sie einen benutzerdefinierten NTFY-Thema-Namen ein, unter dem Benachrichtigungen zusätzlich zum Standardthema veröffentlicht werden. Klicken Sie auf die Schaltfläche mit dem Symbol <IconButton icon="lucide:send-horizontal" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />, um eine Test-Benachrichtigung an das Thema zu senden, oder klicken Sie auf die Schaltfläche mit dem Symbol <IconButton icon="lucide:qr-code" style={{border: 'none', padding: 0, color: 'inherit', background: 'transparent'}} />, um einen QR-Code für das Thema anzuzeigen, um Ihr Gerät konfigurieren zu können, damit es Benachrichtigungen empfängt.

**Vererbungsindikatoren:**

- **Link-Symbol** <IconButton icon="lucide:link" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> in Blau: Zeigt an, dass der Wert von den Server-Standards geerbt wird. Ein Klick auf das Feld erstellt eine Überschreibung zur Bearbeitung.
- **Symbol für unterbrochenen Link** <IconButton icon="lucide:link-2-off" style={{border: 'none', padding: 0, color: '#3b82f6', background: 'transparent'}} /> in Blau: Zeigt an, dass der Wert überschrieben wurde. Klicken Sie auf das Symbol, um zur Vererbung zurückzukehren.

**Verhalten der Zusätzlichen Ziele:**

- Benachrichtigungen werden sowohl an die globalen Einstellungen als auch an die Zusätzliche Ziele gesendet, sofern diese konfiguriert sind.
- Die Einstellung für das Benachrichtigungsereignis für Zusätzliche Ziele ist unabhängig von der Haupteinstellung für Benachrichtigungsereignisse.
- Wenn Zusätzliche Ziele auf **Aus** gesetzt sind, werden keine Benachrichtigungen an diese Ziele gesendet, aber die Hauptbenachrichtigungen funktionieren weiterhin gemäß den primären Einstellungen.
- **Überfällig**-Warnungen zählen als **Warnung** für den zusätzlichen Benachrichtigungsereignis-Filter: Sie werden gesendet, wenn das Ereignis **Alle** oder **Warnungen** ist, und nicht, wenn es **Fehler** oder **Aus** ist. Derselbe Filter gilt für Zusätzliche NTFY-Themen.
- Wenn eine Sicherung von Server-Standards geerbt wird, werden alle Änderungen an den Server-Standards automatisch auf diese Sicherung angewendet (sofern sie nicht überschrieben wurden).
- Während [Tägliche Zusammenfassung](daily-summary-settings.md) aktiviert ist, erhalten zusätzliche E-Mail-Ziele weiterhin entsprechende Ereignisse; nur der Standard-E-Mail-Empfänger wird unterdrückt.

<br/>

## Massenbearbeitung {/* #bulk-edit */}

Sie können die Einstellungen für Zusätzliche Ziele für mehrere Backups gleichzeitig mithilfe der Massenbearbeitungsfunktion bearbeiten. Dies ist besonders nützlich, wenn Sie dieselben Zusätzlichen Ziele auf viele Backup-Aufträge anwenden müssen.

![Dialogfeld für Massenbearbeitung](../../assets/screen-settings-notifications-bulk.png)

1. Navigieren Sie zu [Einstellungen → Backup-Benachrichtigungen](backup-notifications-settings.md).
2. Verwenden Sie die Kontrollkästchen in der ersten Spalte, um die Backups oder Server auszuwählen, die Sie bearbeiten möchten.
   - Verwenden Sie das Kontrollkästchen in der Kopfzeile, um alle sichtbaren Backups auszuwählen oder die Auswahl aufzuheben.
   - Sie können den Filter verwenden, um die Liste vor der Auswahl einzugrenzen.
3. Sobald Backups ausgewählt sind, erscheint eine Leiste für Massenaktionen, die die Anzahl der ausgewählten Backups anzeigt.
4. Klicken Sie auf **Massenbearbeitung**, um das Bearbeitungsdialogfeld zu öffnen.
5. Konfigurieren Sie die Einstellungen für Zusätzliche Ziele:
   - **Benachrichtigungsereignis**: Legen Sie das Benachrichtigungsereignis für alle ausgewählten Backups fest.
   - **Zusätzliche E-Mails**: Geben Sie E-Mail-Adressen ein (durch Kommas getrennt), die auf alle ausgewählten Backups angewendet werden sollen.
   - **Zusätzliches NTFY-Thema**: Geben Sie einen Namen für das NTFY-Thema ein, der auf alle ausgewählten Backups angewendet werden soll.
   - Im Dialogfeld für die Massenbearbeitung stehen Test-Schaltflächen zur Verfügung, um E-Mail-Adressen und NTFY-Themen zu überprüfen, bevor sie auf mehrere Backups angewendet werden.
6. Klicken Sie auf **Speichern**, um die Einstellungen auf alle ausgewählten Backups anzuwenden.

**Alles löschen:**

So entfernen Sie alle Einstellungen für Zusätzliche Ziele von ausgewählten Backups:

1. Wählen Sie die Backups aus, die Sie löschen möchten.
2. Klicken Sie in der Leiste für Massenaktionen auf **Alles löschen**.
3. Bestätigen Sie die Aktion im Dialogfeld.

Dadurch werden alle zusätzlichen E-Mail-Adressen, NTFY-Themen und Benachrichtigungsereignisse für die ausgewählten Backups entfernt. Nach dem Löschen kehren die Backups dazu zurück, von Server-Standards zu erben (sofern welche konfiguriert sind).

<br/>
