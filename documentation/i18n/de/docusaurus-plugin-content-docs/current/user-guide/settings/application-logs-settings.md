# Anwendungsprotokolle {/* #application-logs */}

Der Anwendungsprotokoll-Viewer ermöglicht es Administratoren, alle Anwendungsprotokolle an einem Ort zu überwachen, inklusive Filtern, Exportieren und Echtzeit-Aktualisierungen direkt über die Weboberfläche.

![Anwendungsprotokoll-Viewer](../../assets/screen-settings-application-logs.png)

<br/>

## Verfügbare Aktionen {/* #available-actions */}

| Button                                                              | Beschreibung                                                                                         |
|:--------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:refresh-cw" label="Aktualisieren" />            | Lädt Protokolle manuell aus der ausgewählten Datei neu. Zeigt während der Aktualisierung ein Ladesymbol an und setzt die Nachverfolgung für die Erkennung neuer Zeilen zurück. |
| <IconButton icon="lucide:copy" label="In die Zwischenablage kopieren" />         | Kopiert alle gefilterten Protokollzeilen in die Zwischenablage. Berücksichtigt den aktuellen Suchfilter. Nützlich für schnelles Teilen oder Einfügen in andere Tools. |
| <IconButton icon="lucide:download" label="Exportieren" />               | Lädt Protokolle als Textdatei herunter. Exportiert aus der aktuell ausgewählten Dateiversion und wendet den aktuellen Suchfilter an (falls vorhanden). Dateinamenformat: `duplistatus-logs-YYYY-MM-DD.txt` (Datum im ISO-Format). |
| <IconButton icon="lucide:arrow-down-from-line" />                   | Springt schnell zum Anfang der angezeigten Protokolle. Nützlich, wenn Automatisches Scrollen deaktiviert ist oder beim Navigieren durch lange Protokolldateien. |
| <IconButton icon="lucide:arrow-down-to-line" />                    | Springt schnell zum Ende der angezeigten Protokolle. Nützlich, wenn Automatisches Scrollen deaktiviert ist oder beim Navigieren durch lange Protokolldateien. |

<br/>

## Steuerelemente und Filter {/* #controls-and-filters */}

| Control | Beschreibung |
|:--------|:-----------|
| **Dateiversion** | Wählen Sie die anzuzeigende Protokolldatei aus: **Aktuell** (aktive Datei) oder rotierte Dateien (`.1`, `.2` usw., wobei höhere Zahlen ältere Dateien bezeichnen). |
| **Anzuzeigende Zeilen** | Zeigt die letzten **100**, **500**, **1000** (Standard), **5000** oder **10000** Zeilen aus der ausgewählten Datei an. |
| **Automatisches Scrollen** | Wenn Aktiviert (Standard für die aktuelle Datei), wird automatisch zu neuen Protokolleinträgen gescrollt und alle 2 Sekunden aktualisiert. Funktioniert nur für die **Aktuell** Dateiversion. |
| **Suchen** | Filtert Protokollzeilen nach Text (Groß-/Kleinschreibung wird ignoriert). Filter werden auf die aktuell angezeigten Zeilen angewendet. |

<br/>

Der Kopfbereich der Protokollanzeige zeigt die Anzahl der gefilterten Zeilen, die Gesamtzahl der Zeilen, die Dateigröße und den Zeitstempel der letzten Änderung an.

<br/>
