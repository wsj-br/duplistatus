# Überwachungsprotokolle {/* #audit-logs */}

Das Überwachungsprotokoll bietet eine umfassende Aufzeichnung aller Systemänderungen und Benutzeraktionen in **duplistatus**. Dies hilft bei der Nachverfolgung von Konfigurationsänderungen, Benutzeraktivitäten und Systemvorgängen zu Sicherheits- und Fehlerbehebungszwecken.

![Überwachungsprotokoll](../../assets/screen-settings-audit.png)

## Überwachungsprotokoll-Anzeige {/* #audit-log-viewer */}

Die Überwachungsprotokoll-Anzeige zeigt eine chronologische Liste aller protokollierten Ereignisse mit den folgenden Informationen:

- **Zeitstempel**: Wann das Ereignis aufgetreten ist
- **Benutzer**: Der Benutzername, der die Aktion ausgeführt hat (oder "System" für automatisierte Aktionen)
- **Aktion**: Die spezifische Aktion, die ausgeführt wurde
- **Kategorie**: Die Kategorie der Aktion (Authentifizierung, Benutzerverwaltung, Konfiguration, Sicherung, Serververwaltung, Systemvorgänge)
- **Status**: Ob die Aktion erfolgreich war oder fehlgeschlagen ist
- **Ziel**: Das betroffene Objekt (falls zutreffend)
- **Details**: Zusätzliche Informationen zur Aktion

### Anzeigen von Protokolldetails {/* #viewing-log-details */}

Klicken Sie auf das <IconButton icon="lucide:eye" /> Augensymbol neben einem beliebigen Protokolleintrag, um detaillierte Informationen anzuzeigen, einschließlich:
- Vollständiger Zeitstempel
- Benutzerinformationen
- Vollständige Aktionsdetails (zum Beispiel: geänderte Felder, Statistiken usw.)
- IP-Adresse und User-Agent
- Fehlermeldungen (falls die Aktion fehlgeschlagen ist)

### Exportieren von Überwachungsprotokollen {/* #exporting-audit-logs */}

Sie können gefilterte Überwachungsprotokolle in zwei Formaten exportieren:

| Button | Beschreibung |
|:------|:-----------|
| <IconButton icon="lucide:download" label="CSV"/> | Protokolle als CSV-Datei für die Tabellenkalkulationsanalyse exportieren |
| <IconButton icon="lucide:download" label="JSON"/> | Protokolle als JSON-Datei für die programmgesteuerte Analyse exportieren

:::note
Exporte enthalten nur die Protokolle, die basierend auf Ihren aktiven Filtern aktuell sichtbar sind. Um alle Protokolle zu exportieren, löschen Sie zuerst alle Filter.
:::
