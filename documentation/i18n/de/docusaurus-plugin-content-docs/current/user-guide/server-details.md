# Server-Details {/* #server-details */}

Wenn Sie auf dem Dashboard auf einen Server klicken, öffnet sich eine Seite mit einer Liste der Backups für diesen Server. Sie können alle Backups anzeigen oder ein spezifisches auswählen, falls für den Server mehrere Backups konfiguriert sind.

![Server-Details](../assets/screen-server-backup-list.png)

## Server-/Backup-Statistiken {/* #serverbackup-statistics */}

Dieser Abschnitt zeigt Statistiken entweder für alle Backups auf dem Server oder für ein einzelnes ausgewähltes Backup.

- **BACKUP-JOBS GESAMT**: Gesamtzahl der auf diesem Server konfigurierten Backup-Jobs.
- **BACKUP-LÄUFE GESAMT**: Gesamtzahl der ausgeführten Backup-Läufe (wie vom duplicati-Server gemeldet).
- **VERFÜGBARE VERSIONEN**: Anzahl der verfügbaren Versionen (wie vom duplicati-Server gemeldet).
- **DURCHSCHNITTLICHE DAUER**: Durchschnittliche (arithmetisches Mittel) Dauer der Backups, die in der **duplistatus**-Datenbank aufgezeichnet wurden.
- **GRÖSSE DES LETZTEN BACKUPS**: Größe der Quelldateien aus dem zuletzt empfangenen Backup-Protokoll.
- **GESAMTSPEICHERPLATZ BELEGT**: Auf dem Backup-Ziel belegter Speicher, wie im letzten Backup-Protokoll gemeldet.
- **GESAMT HOCHGELADEN**: Summe aller hochgeladenen Daten, die in der **duplistatus**-Datenbank erfasst sind.

Wenn dieses Backup oder eines der Backups auf dem Server (wenn **Alle Backups** ausgewählt ist) überfällig ist, erscheint eine Meldung unter der Zusammenfassung.

![Server-Details - Überfällige geplante Backups](../assets/screen-server-overdue-message.png)

Klicken Sie auf <IconButton icon="lucide:settings" href="settings/backup-monitoring-settings" label="Konfigurieren"/>, um zu [Einstellungen → Backup-Überwachung](settings/backup-monitoring-settings.md) zu gelangen. Oder klicken Sie auf <SvgButton SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> in der Symbolleiste, um die Weboberfläche des duplicati-Servers zu öffnen und die Protokolle zu prüfen.

<br/>

## Backup-Verlauf {/* #backup-history */}

Diese Tabelle listet die Backup-Protokolle für den ausgewählten Server auf.

![Backup-Verlauf](../assets/screen-backup-history.png)

- **Backup-Name**: Der Name des Backups auf dem duplicati-Server.
- **Datum**: Der Zeitstempel des Backups und die verstrichene Zeit seit der letzten Bildschirmaktualisierung.
- **Status**: Der Status des Backups (Erfolgreich, Warnung, Fehler, Fatal).
- **Warnungen/Fehler**: Die Anzahl der im Backup-Protokoll gemeldeten Warnungen/Fehler.
- **Verfügbare Versionen**: Die Anzahl der verfügbaren Backup-Versionen am Backup-Ziel. Wenn das Symbol ausgegraut ist, wurden keine detaillierten Informationen empfangen.
- **Dateianzahl, Dateigröße, Hochgeladene Größe, Dauer, Speichergröße**: Werte, wie sie vom duplicati-Server gemeldet werden.

:::tip Tipps
• Verwenden Sie das Dropdown-Menü im Abschnitt **Backup-Verlauf**, um **Alle Backups** oder ein spezifisches Backup für diesen Server auszuwählen.

• Sie können jede Spalte sortieren, indem Sie auf ihre Kopfzeile klicken; klicken Sie erneut, um die Sortierreihenfolge umzukehren.
 
• Klicken Sie auf eine beliebige Stelle in einer Zeile, um die [Backup-Informationen](#backup-details) anzuzeigen.

::: 

:::note
Wenn **Alle Backups** ausgewählt ist, zeigt die Liste standardmäßig alle Backups sortiert von neuesten bis ältesten an.
:::

<br/>

## Backup-Informationen {/* #backup-details */}

Durch Klicken auf ein Status-Badge im Dashboard (Tabellenansicht) oder auf eine beliebige Zeile in der Backup-Verlaufstabelle werden die detaillierten Backup-Informationen angezeigt.

![Backup-Informationen](../assets/screen-backup-detail.png)

- **Server details**: Servername, Alias und Notiz.
- **Backup-Informationen**: Der Zeitstempel der Sicherung und deren ID.
- **Backup-Statistiken**: Eine Zusammenfassung der gemeldeten Zähler, Größen und Dauer.
- **Protokollzusammenfassung**: Die Anzahl der gemeldeten Meldungen.
- **Verfügbare Versionen**: Eine Liste der verfügbaren Versionen (wird nur angezeigt, wenn die Informationen in den Protokollen empfangen wurden).
- **Meldungen/Warnungen/Fehler**: Die Ausführungsprotokolleinträge, die von duplicati empfangen wurden. Der Untertitel gibt an, wann der Bericht weniger Einträge enthält als die gemeldete Gesamtzahl.

<br/>

:::note
Die [Anleitungen zur duplicati-Konfiguration](../installation/duplicati-server-configuration.md#log-lines-and-available-versions) erläutern, wie Protokolleinträge einbezogen und das Berichtslimit angepasst werden. Verfügbare Versionen werden ab dem ausgewählten Durchlauf gemeldet; duplistatus überprüft nicht, ob diese Versionen noch wiederhergestellt werden können.
:::
