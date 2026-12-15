# Sicherungsmetriken {/* #backup-metrics */}

Ein Diagramm der Sicherungsmetriken im Zeitverlauf wird sowohl auf dem Dashboard (Tabellenansicht) als auch auf der Seite mit den Server-Details angezeigt.

- **Dashboard**: Das Diagramm zeigt die Gesamtzahl der in der **duplistatus**-Datenbank aufgezeichneten Sicherungen. Wenn Sie das Karten-Layout verwenden, können Sie einen Server auswählen, um dessen konsolidierte Metriken zu sehen (wenn das Seitenpanel Metriken anzeigt).
- **Server-Details**-Seite: Das Diagramm zeigt Metriken für den ausgewählten Server (für alle seine Sicherungen) oder für eine einzelne, spezifische Sicherung.

![Sicherungsmetriken](../assets/screen-metrics.png)

## Inline-Diagrammsteuerelemente {/* #inline-chart-controls */}

Schnellzugriffssteuerelemente sind direkt in den Kopfzeilen der Diagrammpanels verfügbar, um eine einfache Konfiguration ohne Navigation zu den Anzeigeeinstellungen zu ermöglichen:

### Zeitbereichsauswahl {/* #time-range-selector */}

In der Diagrammkopfzeile erscheinen Schaltflächen zur schnellen Auswahl des Zeitbereichs: **1W | 2W | 1M | 3M**

- **1W**: Zuletzt 7 Tage (rollierendes Fenster)
- **2W**: Zuletzt 14 Tage (rollierendes Fenster)
- **1M**: Zuletzt 30 Tage (rollierendes Fenster, Standard)
- **3M**: Zuletzt 90 Tage (rollierendes Fenster)

Änderungen, die hier vorgenommen werden, werden mit Ihren Anzeigeeinstellungen synchronisiert, sodass Ihre Präferenz bei Seitenaktualisierungen gespeichert bleibt.

### Umschalter für Diagrammstil {/* #chart-style-toggle */}

Ein Umschalter in der Diagrammkopfzeile ermöglicht den Wechsel zwischen:

- **Geglättete Linien**: Datenpunkte werden mit geglätteten Kurven verbunden angezeigt
- **Balkendiagramm**: Daten werden als diskrete Balken für jeden Zeitraum angezeigt

Beide Modi verwenden eine Zeit-Bucket-Aggregation für eine optimale Anzeige. Leere Zeiträume im Balkenmodus zeigen keinen Balken an. Ihre Präferenz bleibt bei Seitenaktualisierungen erhalten und wird mit den Anzeigeeinstellungen synchronisiert.

## Konsolidierung von Diagrammdaten {/* #chart-data-consolidation */}

Wenn mehrere Sicherungen am selben Tag stattfinden, konsolidiert **duplistatus** die Daten, bevor sie in Diagrammen angezeigt werden:

- **SUM**: Wird für kumulative Metriken verwendet (Dauer, Dateianzahl, Dateigröße, Hochgeladene Größe)
- **LAST**: Wird für Speichergröße verwendet (der aktuellste Wert des Tages)
- **MAX**: Wird für Verfügbare Versionen verwendet (die höchste Anzahl des Tages)

Diese Konsolidierung erfolgt vor der Anwendung des Zeit-Bucketing, um genaue aggregierte Metriken sicherzustellen. Zum Beispiel führen zwei Sicherungen am 12.05.26 zu einem konsolidierten Datenpunkt im Diagramm.

## Metrikdefinitionen {/* #metric-definitions */}

- **Hochgeladene Größe**: Gesamtmenge der Daten, die während der Sicherungen vom duplicati-Server zum Ziel (lokaler Speicher, FTP, Cloud-Anbieter, ...) pro Tag hochgeladen/übertragen wurden.
- **Dauer**: Die Gesamtdauer aller empfangenen Sicherungen pro Tag in HH:MM.
- **Dateianzahl**: Die Summe des Dateianzahl-Zählers, der für alle Sicherungen pro Tag empfangen wurde.
- **Dateigröße**: Die Summe der Dateigröße, die vom duplicati-Server für alle empfangenen Sicherungen pro Tag gemeldet wurde.
- **Speichergröße**: Die Summe des verwendeten Speicherplatzes auf dem Sicherungsziel, wie sie vom duplicati-Server pro Tag gemeldet wird.
- **Verfügbare Versionen**: Die Summe aller verfügbaren Versionen für alle Sicherungen pro Tag.

:::note
Sie können das Steuerelement [Anzeigeeinstellungen](settings/display-settings.md) verwenden, um den Zeitbereich für das Diagramm zu Konfigurieren.
:::
