# Datenbankwartung {/* #database-maintenance */}

Verwalten Sie Ihre Sicherungsdaten und optimieren Sie die Leistung durch Datenbankwartungsvorgänge.

![Datenbankwartung](../../assets/screen-settings-database-maintenance.png)

<br/>

## Datenbank-Backup {/* #database-backup */}

Erstellen Sie eine Sicherung Ihrer gesamten Datenbank zur Aufbewahrung oder für Migrationszwecke.

1. Navigieren Sie zu [Einstellungen → Datenbankwartung](database-maintenance.md).
2. Wählen Sie im Bereich **Datenbank-Backup** ein Backup-Format aus:
    - **Datenbankdatei (.db)**: Binärformat – schnellste Sicherung, bewahrt die gesamte Datenbankstruktur exakt
    - **SQL-Dump (.sql)**: Textformat – für Menschen lesbare SQL-Anweisungen, kann vor der Wiederherstellung bearbeitet werden
3. Klicken Sie auf <IconButton icon="lucide:download" label="Backup herunterladen" />.
4. Die Sicherungsdatei wird mit einem Zeitstempel im Dateinamen auf Ihren Computer heruntergeladen.

**Backup-Formate:**

- **.db-Format**: Empfohlen für regelmäßige Sicherungen. Erstellt eine exakte Kopie der Datenbankdatei unter Verwendung der Backup-API von SQLite, was die Konsistenz auch während der Verwendung der Datenbank sicherstellt.
- **.sql-Format**: Nützlich für Migrationen, Überprüfungen oder wenn Sie die Daten vor der Wiederherstellung bearbeiten müssen. Enthält alle SQL-Anweisungen, die zur Neuerstellung der Datenbank erforderlich sind.

Keines der Formate enthält `/app/data/.duplistatus.key`. Erstellen Sie auch eine `0400` dieser Datei, falls Sie verschlüsselte Einstellungen auf einer anderen Instanz wiederherstellen müssen. Bewahren Sie den Schlüssel privat auf und behalten Sie dessen Berechtigungen bei.

**Bewährte Methoden:**

- Erstellen Sie regelmäßige Sicherungen vor größeren Vorgängen (Bereinigung, Zusammenführung usw.)
- Speichern Sie Sicherungen an einem sicheren Ort getrennt von der Anwendung
- Testen Sie Wiederherstellungsverfahren regelmäßig, um sicherzustellen, dass die Sicherungen gültig sind

<br/>

## Datenbank wiederherstellen {/* #database-restore */}

Stellen Sie Ihre Datenbank aus einer zuvor erstellten Sicherungsdatei wieder her.

1. Navigieren Sie zu [Einstellungen → Datenbankwartung](database-maintenance.md).
2. Klicken Sie im Bereich **Datenbank wiederherstellen** auf die Dateieingabe und wählen Sie eine Sicherungsdatei aus:
    - Unterstützte Formate: `.db`, `.sql`, `.sqlite`, `.sqlite3`
    - Maximale Dateigröße: 200 MB
3. Klicken Sie auf <IconButton icon="lucide:upload" label="Datenbank wiederherstellen" />.
4. Bestätigen Sie die Aktion im Dialogfeld.

**Wiederherstellungsprozess:**

- Vor der Wiederherstellung wird automatisch eine Sicherheitskopie der Aktuell Datenbank erstellt
- Die Aktuell Datenbank wird durch die Sicherungsdatei ersetzt
- Alle Sitzungen werden aus Sicherheitsgründen gelöscht (Benutzer müssen sich erneut Anmelden)
- Die Datenbankintegrität wird nach der Wiederherstellung überprüft
- Alle Caches werden gelöscht, um aktuelle Daten sicherzustellen

**Wiederherstellungsformate:**

- **.db-Dateien**: Die Datenbankdatei wird direkt ersetzt. Schnellste Wiederherstellungsmethode.
- **.sql-Dateien**: SQL-Anweisungen werden ausgeführt, um die Datenbank neu zu erstellen. Ermöglicht bei Bedarf eine selektive Wiederherstellung.

:::warning
Das Wiederherstellen einer Datenbank **ersetzt alle Aktuell Daten**. Diese Aktion kann nicht rückgängig gemacht werden.  
Eine Sicherheitskopie wird automatisch erstellt, es wird jedoch empfohlen, vor der Wiederherstellung eine eigene Sicherung zu erstellen.
 
**Wichtig:** Nach der Wiederherstellung werden alle Benutzersitzungen aus Sicherheitsgründen gelöscht. Sie müssen sich erneut Anmelden.
:::

**Fehlerbehebung:**

- Wenn die Wiederherstellung fehlschlägt, wird die ursprüngliche Datenbank automatisch aus der Sicherung wiederhergestellt
- Stellen Sie sicher, dass die Sicherungsdatei nicht beschädigt ist und dem erwarteten Format entspricht
- Für einen Umzug auf eine andere Instanz stellen Sie den passenden `.duplistatus.key` im Datenverzeichnis wieder her, bevor Sie die Anwendung mit der wiederhergestellten Datenbank starten. Ohne den passenden Schlüssel müssen Sie verschlüsselte Einstellungen wie SMTP- und duplicati Server-Passwörter erneut eingeben.
- Bei großen Datenbanken kann der Wiederherstellungsprozess mehrere Minuten dauern

<br/>

---

<br/>

:::note
Dies gilt für alle unten aufgeführten Wartungsfunktionen: Alle Statistiken im Dashboard, auf Detailseiten und in Diagrammen werden anhand von Daten aus der **duplistatus**-Datenbank berechnet. Das Löschen alter Informationen wirkt sich auf diese Berechnungen aus.
 
Wenn Sie versehentlich Daten löschen, können Sie diese über die Funktion [Backup-Protokolle sammeln](../collect-backup-logs.md) wiederherstellen.
:::

Der Cron-Dienst **komprimiert** die Datenbank außerdem jeden Sonntag um 04:00 Uhr UTC. Dieser Durchlauf löscht Backup-Zeilen, deren Server nicht mehr existiert, Server-Zeilen ohne verbleibende Backup-Berichte, verbliebene Einstellungen für Backup-Überwachung und überfällige Benachrichtigungen, alte Zeilen für die Tägliche Zusammenfassung und führt SQLite `VACUUM` aus, um Speicherplatz freizugeben. Das Löschen eines Servers oder Backup-Jobs bereinigt die entsprechenden Einstellungen sofort.

<br/>

## Datenbereinigungszeitraum {/* #data-cleanup-period */}

Entfernen Sie veraltete Backup-Datensätze, um Speicherplatz freizugeben und die Systemleistung zu verbessern.

1.  Navigieren Sie zu [Einstellungen → Datenbankwartung](database-maintenance.md).
2.  Wählen Sie einen Aufbewahrungszeitraum:
    - **6 Monate**: Datensätze der letzten 6 Monate beibehalten.
    - **1 Jahr**: Datensätze des letzten Jahres beibehalten.
    - **2 Jahre**: Datensätze der letzten 2 Jahre beibehalten (Standard).
    - **Alle Daten löschen**: Alle Backup-Datensätze und Server entfernen. 
3.  Klicken Sie auf <IconButton icon="lucide:trash-2" label="Alte Datensätze löschen" />.
4.  Bestätigen Sie die Aktion im Dialogfeld.

**Auswirkungen der Bereinigung:**

- Löscht Backup-Datensätze, die älter als der ausgewählte Zeitraum sind
- Aktualisiert alle zugehörigen Statistiken und Metriken

:::warning

Die Auswahl der Option "Alle Daten löschen" wird **dauerhaft alle Backup-Datensätze und Konfigurationseinstellungen** aus dem System entfernen.

Es wird dringend empfohlen, vor diesem Vorgang ein Datenbank-Backup zu erstellen.

:::

<br/>

## Backup-Job löschen {/* #delete-backup-job-data */}

Entfernen Sie Daten eines bestimmten Backup-Jobs (Typ).

1.  Navigieren Sie zu [Einstellungen → Datenbankwartung](database-maintenance.md).
2.  Wählen Sie einen Backup-Job aus der Dropdown-Liste.
    - Die Backups werden nach Server-Alias oder Name und anschließend nach Backup-Name sortiert.
3.  Klicken Sie auf <IconButton icon="lucide:folder-open" label="Backup-Job löschen" />.
4.  Bestätigen Sie die Aktion im Dialogfeld.

**Auswirkungen der Löschung:**

- Löscht dauerhaft alle Daten, die mit diesem Backup-Job / Server verknüpft sind.
- Bereinigt zugehörige Konfigurationseinstellungen.
- Aktualisiert die Dashboard-Statistiken entsprechend.

<br/>

## Serverdaten löschen {/* #delete-server-data */}

Entfernen Sie einen bestimmten Server und alle zugehörigen Backup-Daten.

1.  Navigieren Sie zu [Einstellungen → Datenbankwartung](database-maintenance.md).
2.  Wählen Sie einen Server aus der Dropdown-Liste.
3.  Klicken Sie auf <IconButton icon="lucide:server" label="Serverdaten löschen" />.
4.  Bestätigen Sie die Aktion im Dialogfeld.

**Auswirkungen der Löschung:**

- Löscht dauerhaft den ausgewählten Server und alle zugehörigen Backup-Datensätze
- Bereinigt zugehörige Konfigurationseinstellungen
- Aktualisiert die Dashboard-Statistiken entsprechend

<br/>

## Doppelte Server zusammenführen {/* #merge-duplicate-servers */}

Erkennen und führen Sie doppelte Server zusammen, die denselben Namen, aber unterschiedliche IDs haben. Verwenden Sie diese Funktion, um sie in einem einzigen Servereintrag zu konsolidieren.

Dies kann vorkommen, wenn sich die `machine-id` von duplicati nach einem Upgrade oder einer Neuinstallation ändert. Doppelte Server werden nur angezeigt, wenn sie vorhanden sind. Wenn keine Duplikate erkannt werden, zeigt der Abschnitt eine Meldung an, dass alle Server eindeutige Namen haben.

1. Navigieren Sie zu [Einstellungen → Datenbankwartung](database-maintenance.md).
2. Wenn doppelte Server erkannt werden, erscheint ein Abschnitt **Doppelte Server zusammenführen**.
3. Überprüfen Sie die Liste der doppelten Servergruppen:
    - Jede Gruppe zeigt Server mit demselben Namen, aber unterschiedlichen IDs
    - Der **Zielserver** (neuester nach Erstellungsdatum) ist hervorgehoben
    - **Alte Server-IDs**, die zusammengeführt werden, sind separat aufgelistet
4. Wählen Sie die zusammenzuführenden Servergruppen aus, indem Sie das Kontrollkästchen neben der jeweiligen Gruppe aktivieren.
5. Klicken Sie auf <IconButton icon="lucide:git-merge" label="Ausgewählte Server zusammenführen" />.
6. Bestätigen Sie die Aktion im Dialogfeld.

**Zusammenführungsprozess:**

- Alle alten Server-IDs werden in den Zielserver (neuester nach Erstellungsdatum) zusammengeführt
- Wenn die zusammenzuführenden Server zu mehr als einer benannten [Servergruppe](server-settings.md#server-groups) gehören, wird die Zusammenführung angehalten, bis sie eine gemeinsame Gruppe haben oder alle nicht gruppiert sind. Eine einzelne Gruppe wird auf dem verbleibenden Server beibehalten
- Alle Sicherungsdatensätze und Konfigurationen werden auf den Zielserver übertragen
- Doppelte `backup_id`-Werte für denselben Backup-Name werden zu einer einzigen ID konsolidiert (die aktuellste Sicherungszeile gewinnt)
- Die alten Servereinträge werden gelöscht
- Die Dashboard-Statistiken werden automatisch aktualisiert

:::info[WICHTIG]
Diese Aktion kann nicht rückgängig gemacht werden. Ein Datenbank-Backup wird vor der Bestätigung empfohlen.  
:::

<br/>
