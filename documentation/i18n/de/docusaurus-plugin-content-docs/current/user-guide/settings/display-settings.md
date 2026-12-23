# Anzeige {/* #display */}

Konfigurieren Sie die Benutzeroberfläche und die Anzeigeeinstellungen. Diese Auswahl wird im angemeldeten Konto Gespeichert, sodass sie dem Benutzer über verschiedene Browser hinweg folgt und auch nach dem Abmelden, nach dem Löschen von Websitedaten und nach dem Neustart des Containers erhalten bleibt.

![Anzeigeeinstellungen](../../assets/screen-settings-display.png)

<br/>

| Einstellung                   | Beschreibung                                         | Standardwert      |
|:--------------------------|:----------------------------------------------------|:-------------------|
| **Tabellengröße**            | Anzahl der Zeilen pro Seite auf der Seite mit den Serverdetails. | 5 Zeilen             |
| **Version im Dashboard anzeigen** | Zeigt oder verbirgt die duplicati-Version auf den Dashboard-Karten. Die Dashboard-Tabelle zeigt immer die Spalte Version an. Auch verfügbar unter [duplicati-Versionen](duplicati-versions.md). | Ein |
| **Gruppe im Dashboard anzeigen** | Zeigt oder verbirgt den Namen der Servergruppe auf den Dashboard-Karten. Das Element bleibt ausgeblendet, wenn kein Server einer Gruppe angehört. | Ein |
| **Design**                 | Wählen Sie zwischen hell, dunkel oder der Anpassung an das Erscheinungsbild Ihres Betriebssystems (bevorzugt Hell-/Dunkelmodus). | OS-Einstellung folgen, wenn nicht festgelegt |
| **Zeitraum des Diagramms**      | Zeitintervall, das in den Diagrammen angezeigt wird. Verfügbare Optionen: **1W** (letzte 7 Tage), **2W** (letzte 14 Tage), **1M** (letzte 30 Tage), **3M** (letzte 90 Tage). Sie können den Zeitraum auch direkt über die Diagrammüberschriften umschalten. | 1 Monat            |
| **Diagrammstil**           | Wählen Sie zwischen geglätteten Liniendiagrammen oder der Visualisierung als Balkendiagramm. Beide Modi verwenden eine Zeit-Bucket-Aggregation für eine optimale Darstellung. Sie können auch direkt über die Diagrammüberschriften umschalten. | Geglättete Linien       |
| **Format-Gebietsschema**         | Wählen Sie ein Format-Gebietsschema unabhängig von Ihrer UI-Sprache (416 Gebietsschemata werden unterstützt). Dies beeinflusst die Anzeige von Datum, Zeit und Zahlen. Phrasen für relative Zeit (zum Beispiel "in 2 Stunden") folgen dem Format-Gebietsschema, sofern **Relative Zeit in der UI-Sprache beibehalten** nicht aktiviert ist. Eine Live-Vorschau enthält Datum, Zeit, Zahl und ein Beispiel für relative Zeit. Beispiel: UI-Sprache = Deutsch, Format-Gebietsschema = Englisch (UK) → Deutsche UI mit UK-Datumsformaten. | Basierend auf Gebietsschema |
| **Relative Zeit in der UI-Sprache beibehalten** | Wenn aktiviert, folgen Phrasen wie "in 2 Stunden" der Einstellung **Benutzer → Sprache** anstelle des Format-Gebietsschemas. Datum, Zeit und Zahlen verwenden weiterhin das Format-Gebietsschema. Standardmäßig Aus. | Aus |
| **Intervall für automatische Aktualisierung** | Wie oft Seiten automatisch aktualisiert werden.              | 1 Minute           |
| **Sortierreihenfolge der Karten**      | Wie Dashboard-Karten sortiert werden. | Servername (A-Z)  |
| **Zuerst nach Gruppe**        | Wenn Ein, bleiben die Karten in der Reihenfolge der Gruppennamen, wobei nicht gruppierte Server zuletzt stehen und die **Sortierreihenfolge der Karten** innerhalb jeder Gruppe angewendet wird. Wenn Aus, wird die **Sortierreihenfolge der Karten** auf die gesamte Kartenliste angewendet. | Ein |
| **Wochenanfang**         | Konfigurieren Sie, wann die Woche beginnt.                     | Basierend auf Gebietsschema    |

<br/>

:::tip
**Schnellzugriff**: Sie können schnell auf diese Seite zugreifen, indem Sie mit der rechten Maustaste auf die Schaltfläche zur automatischen Aktualisierung in der Anwendungs-Symbolleiste klicken.
:::
