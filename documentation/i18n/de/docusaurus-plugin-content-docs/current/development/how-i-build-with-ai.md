# Wie ich diese Anwendung mit KI-Tools erstelle {/* #how-i-build-this-application-using-ai-tools */}

# Motivation {/* #motivation */}

Ich habe angefangen, duplicati als Sicherungstool für meine Heimserver zu verwenden. Ich habe das offizielle [Duplicati dashboard](https://app.duplicati.com/) und [Duplicati Monitoring](https://www.duplicati-monitoring.com/) ausprobiert, hatte aber zwei Hauptanforderungen: (1) selbst gehostet; und (2) eine API für die Integration mit [Homepage](https://gethomepage.dev/), da ich sie für die Homepage meines Home-Labs verwende.

Ich habe auch versucht, mich direkt mit jedem duplicati-Server im Netzwerk zu verbinden, aber die Authentifizierungsmethode war nicht mit Homepage kompatibel (oder ich konnte sie nicht richtig konfigurieren).

Da ich auch mit KI-Code-Tools experimentierte, beschloss ich, dieses Tool mithilfe von KI zu erstellen. Hier ist der Prozess, den ich verwendet habe...

# Verwendete Tools {/* #tools-used */}

1. Für die Benutzeroberfläche: [Google's Firebase Studio](https://firebase.studio/)
2. Für die Implementierung: Cursor (https://www.cursor.com/)

:::note
Ich habe Firebase für die Benutzeroberfläche verwendet, aber Sie können auch [v0.app](https://v0.app/) oder ein anderes Tool verwenden, um den Prototyp zu generieren. Ich habe Cursor verwendet, um die Implementierung zu generieren, aber Sie können auch andere Tools wie VS Code/Copilot, Windsurf usw. verwenden.
:::

# Benutzeroberfläche {/* #ui */}

Ich habe ein neues Projekt in [Firebase Studio](https://studio.firebase.google.com/) erstellt und diesen Prompt in der Funktion "Prototype an app with AI" verwendet:

> Eine Web-Dashboard-Anwendung mit Tailwind/React, um die von der duplicati-Sicherungslösung gesendeten Sicherungsergebnisse (unter Verwendung der Option --send-http-url im JSON-Format) mehrerer Maschinen in einer SQLite3-Datenbank zu konsolidieren und den Status der Sicherung, die Größe und die hochgeladene Größe zu verfolgen.
> 
> Die erste Seite des Dashboards sollte eine Tabelle mit dem letzten Backup jeder Maschine enthalten, einschließlich Maschinenname, Anzahl der in der Datenbank gespeicherten Backups, Status letztes Backup, Dauer (hh:mm:ss), Anzahl der Warnungen und Fehler.
> 
> Wenn man auf eine Maschinenzeile klickt, soll eine Detailseite der ausgewählten Maschine mit einer Liste der gespeicherten Backups (paginiert) angezeigt werden, einschließlich Backup-Name, Datum und Zeit des Backups, wie lange es her ist, Status, Anzahl der Warnungen und Fehler, Anzahl der Dateien, Größe der Dateien, hochgeladene Größe und Gesamtspeicherplatz. Fügen Sie auf der Detailseite auch ein Diagramm mit Tremor hinzu, das die Entwicklung der Felder zeigt: hochgeladene Größe, Dauer in Minuten, Anzahl der untersuchten Dateien, Größe der untersuchten Dateien. Das Diagramm sollte jeweils ein Feld darstellen, mit einem Dropdown-Menü zur Auswahl des gewünschten Feldes. Das Diagramm muss zudem alle in der Datenbank gespeicherten Backups darstellen, nicht nur die in der paginierten Tabelle angezeigten.
> 
> Die Anwendung muss einen API-Endpunkt bereitstellen, um den POST vom duplicati-Server zu empfangen, und einen weiteren API-Endpunkt, um alle Details des letzten Backups einer Maschine als JSON abzurufen.
> 
> Das Design sollte modern und responsiv sein und Symbole sowie andere visuelle Hilfsmittel enthalten, um die Lesbarkeit zu erleichtern. Der Code muss sauber, prägnant und leicht zu warten sein. Verwenden Sie moderne Tools wie pnpm für die Verwaltung der Abhängigkeiten.
> 
> Die Anwendung muss ein auswählbares Dunkel- und Hell-Design haben.
> 
> Die Datenbank sollte diese vom duplicati-JSON empfangenen Felder speichern:

```json
"{ "Data": { "DeletedFiles": 0, "DeletedFolders": 0, "ModifiedFiles": 0, "ExaminedFiles": 15399, "OpenedFiles": 1861, "AddedFiles": 1861, "SizeOfModifiedFiles": 0, "SizeOfAddedFiles": 13450481, "SizeOfExaminedFiles": 11086692615, "SizeOfOpenedFiles": 13450481, "NotProcessedFiles": 0, "AddedFolders": 419, "TooLargeFiles": 0, "FilesWithError": 0, "ModifiedFolders": 0, "ModifiedSymlinks": 0, "AddedSymlinks": 0, "DeletedSymlinks": 0, "PartialBackup": false, "Dryrun": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "EndTime": "2025-04-21T23:46:38.3568274Z", "BeginTime": "2025-04-21T23:45:46.9712217Z", "Duration": "00:00:51.3856057", "WarningsActualLength": 0, "ErrorsActualLength": 0, "BackendStatistics": { "BytesUploaded": 8290314, "BytesDownloaded": 53550393, "KnownFileSize": 9920312634, "LastBackupDate": "2025-04-22T00:45:46+01:00", "BackupListCount": 6, "ReportedQuotaError": false, "ReportedQuotaWarning": false, "MainOperation": "Backup", "ParsedResult": "Success", "Interrupted": false, "Version": "2.1.0.5 (2.1.0.5_stable_2025-03-04)", "BeginTime": "2025-04-21T23:45:46.9712252Z", "Duration": "00:00:00", "WarningsActualLength": 0, "ErrorsActualLength": 0 } }, "Extra": { "OperationName": "Backup", "machine-id": "66f5ffc7ff474a73a3c9cba4ac7bfb65", "machine-name": "WSJ-SER5", "backup-name": "WSJ-SER5 Local files", "backup-id": "DB-2" } } "
```

Dies generierte einen App-Blueprint, den ich anschließend leicht modifizierte (siehe unten), bevor ich auf **Prototype this App** klickte:

![appblueprint](/img/app-blueprint.png)

Ich habe später diese Prompts verwendet, um das Design und das Verhalten anzupassen und zu verfeinern:

> Entfernen Sie die Schaltfläche "Details anzeigen" von der Dashboard-Übersichtsseite und den Link auf dem Maschinennamen. Wenn der Benutzer irgendwo auf die Zeile klickt, wird die Detailseite angezeigt.

> Verwenden Sie bei der Darstellung von Größen in Bytes eine automatische Skalierung (KB, MB, GB, TB).

> Verschieben Sie auf der Detailseite das Diagramm unter die Tabelle. Ändern Sie die Farbe des Balkendiagramms in eine andere Farbe, die mit hellen und dunklen Designs kompatibel ist.

> Reduzieren Sie auf der Detailseite die Anzahl der Zeilen, um 5 Backups pro Seite anzuzeigen.

> Fügen Sie in der Dashboard-Übersicht oben eine Zusammenfassung mit der Anzahl der Maschinen in der Datenbank, der Gesamtzahl der Backups aller Maschinen, der gesamten hochgeladenen Größe aller Backups und dem gesamten von allen Maschinen belegten Speicherplatz hinzu. Fügen Sie Symbole hinzu, um die Visualisierung zu erleichtern.

> Bitte speichern Sie das vom Benutzer ausgewählte Design dauerhaft. Fügen Sie außerdem einige seitliche Ränder hinzu und lassen Sie die Benutzeroberfläche 90 % der verfügbaren Breite nutzen.

> Fügen Sie in der Detail-Header-Karte für den Computer eine Zusammenfassung mit der Gesamtzahl der für diesen Computer gespeicherten Backups, einer Statistik zum Backup-Status, der Anzahl der Warnungen und Fehler des letzten Backups, der durchschnittlichen Dauer in hh:mm:ss, der gesamten hochgeladenen Größe aller Backups sowie dem verwendeten Speicherplatz basierend auf den empfangenen Informationen zum letzten Backup hinzu.

> Gestalten Sie die Zusammenfassung kleiner und kompakter, um den Platzbedarf zu reduzieren.

> Wenn das Datum letztes Backup angezeigt wird, zeigen Sie in derselben Zelle in einer kleinen grauen Schrift an, wie lange das Backup zurückliegt (zum Beispiel: vor x Minuten, vor x Stunden, vor x Tagen, vor x Wochen, vor x Monaten, vor x Jahren).

> Platzieren Sie in der Übersicht das Datum letztes Backup vor dem Status letztes Backup.

Nachdem ich diese Prompts durchlaufen hatte, generierte Firebase den Prototyp, wie in den folgenden Screenshots zu sehen:

![Prototyp](/img/screen-prototype.png)

![Prototyp-Detail](/img/screen-prototype-detail.png)

:::note
Ein interessanter Punkt war, dass Firebase Studio seit der ersten Interaktion zufällige Daten generierte, um die Seiten/Diagramme zu füllen, wodurch der Prototyp wie eine Live-Anwendung funktionierte.
:::

Nach Fertigstellung des ersten Prototyps griff ich durch Klicken auf die Schaltfläche `</>` in der Benutzeroberfläche auf den Quellcode zu. Anschließend verwendete ich die Git-Erweiterung, um den Code zu exportieren und in ein privates Repository auf [GitHub](https://www.github.com) zu pushen.

# Backend {/* #backend */}

## Einrichtung {/* #setup */}

Ich habe den Code von GitHub heruntergeladen (unter Verwendung des Befehls `git clone`) in einen lokalen Ordner (in meinem Fall ein Raspberry Pi 5 mit Linux) und die Abhängigkeiten Node.js, npm und pnpm installiert. Weitere Details finden Sie in [DEVELOPMENT.md](../development/setup.md).

Ich habe Cursor so eingerichtet, dass ich von meinem Windows-Rechner aus über eine SSH-Verbindung auf den Code-Ordner zugreifen kann.

Ich habe ein Beispiel des von duplicati gesendeten JSON in eine Datei kopiert (siehe Dokument [sample backup report](../api-reference/database-values)) und dabei einige unerwünschte Felder entfernt.

## Implementierung {/* #implementation */}

Ich habe einen ersten Prompt verwendet, um mit der Implementierung zu beginnen, wobei ich mich auf Persistenz, Korrekturen und neue Funktionen konzentrierte. Es war ein langer, aber sehr interessanter Prozess.

### Verwendung von KI zur Generierung des Prompts {/* #using-ai-to-generate-the-prompt */}

Ich habe einen detaillierten Prompt mithilfe von Cursor Chat (**Manual**-Modus, **Auto**-Modell) erstellt:

> verbessern Sie diesen Text als Prompt für das Cursor AI-Tool, um die Implementierung eines Anwendungsprototyps zu generieren:
> 
> bitte erstellen Sie einen Plan, um die vollständige Implementierung eines Next.js-Anwendungsprototyps aus dieser Codebasis zu generieren. Ihre Implementierung sollte die bereitgestellte Codebasis gründlich analysieren, um die exakte visuelle Ästhetik, die Benutzererfahrung und den Navigationsfluss beizubehalten. Verwenden Sie für die Datenspeicherung SQLite3. Generieren Sie die Datenbank und füllen Sie sie unter Verwendung der Struktur und des Inhalts aus dem Dokument [sample backup report](../api-reference/database-values), wobei sichergestellt wird, dass jedes Feld aus dem JSON vollständig integriert und persistent gespeichert wird.

Die KI generierte den folgenden Prompt:

>Erstellen Sie einen umfassenden Implementierungsplan für einen Next.js-Anwendungsprototyp mit den folgenden Anforderungen:
>
>1. Technischer Stack:
>   - Next.js 14+ mit App Router
>   - TypeScript für Typsicherheit
>   - SQLite3 für Datenpersistenz
>   - TailwindCSS für das Styling
>   - React Server Components, wo angemessen
>   - Client-Komponenten für interaktive Elemente
>
>2. Datenbankdesign:
>   - Analysieren Sie das Beispiel-Backup-Berichtsdokument, um ein optimales SQLite-Schema zu erstellen
>   - Entwerfen Sie Tabellen, um alle Sicherungsdaten effizient zu speichern
>   - Fügen Sie Indizes für häufige Abfragen hinzu
>   - Implementieren Sie Datenvalidierung und Typsicherheit
>
>3. Anwendungsstruktur:
>   - Implementieren Sie die exakte UI/UX aus der bereitgestellten Codebasis
>   - Erstellen Sie wiederverwendbare Komponenten für allgemeine Elemente
>   - Richten Sie das Routing mithilfe des App Routers ein
>   - Implementieren Sie responsive Layouts
>   - Fügen Sie Unterstützung für Dunkel/Hell-Design hinzu
>
>4. Kernfunktionen:
>   - Dashboard-Übersicht mit Maschinenzustandstabelle
>   - Detaillierte Maschinenansicht mit Backup-Verlauf
>   - Datenvisualisierung mithilfe von Diagrammen
>   - Echtzeit-Statusaktualisierungen für Sicherungen
>   - Korrekte Fehlerbehandlung und Ladezustände
>
>5. Datenverwaltung:
>   - Erstellen Sie API-Routen für Datenoperationen
>   - Implementieren Sie effiziente Datenabrufstrategien
>   - Fügen Sie eine korrekte Datenvalidierung hinzu
>   - Integrieren Sie eine Fehlerbehandlung für Datenbankoperationen
>
>Bitte stellen Sie einen detaillierten Implementierungsplan bereit, der alle diese Aspekte abdeckt und gleichzeitig das bestehende visuelle Design und die Benutzererfahrung beibehält.

Ich habe den generierten Prompt in die Zwischenablage kopiert.

### Starten der Implementierungsreise {/* #start-the-implementation-journey */}

Ich habe einen neuen Chat durch Klicken auf die **+**-Schaltfläche erstellt, in den **Agent**-Modus gewechselt und den Prompt mit Strg+Umschalt+V (als Text) eingefügt.

Nachdem der Plan generiert wurde, habe ich `please, implement this plan` in den Chat eingegeben, um mit der Implementierung zu beginnen.

:::note
Ich habe nur den Startpunkt eingefügt, da ich nicht alle verwendeten Prompts aufgezeichnet habe. Es waren sehr viele.
:::

# Hinweise {/* #notes */}

- Einige Modelle können beim Beheben von Fehlern stecken bleiben. "claude-3.5" und "claude-4" sind normalerweise besser, aber manchmal muss man ein anderes Modell ausprobieren (GPT, Gemini usw.).
Verwenden Sie bei komplexen Fehlern einen Prompt zur Analyse möglicher Ursachen des Fehlers, anstatt einfach nur um eine Behebung zu bitten.
- Verwenden Sie bei komplexen Änderungen einen Prompt, um einen Plan zu erstellen, und bitten Sie dann den KI-Agenten, diesen umzusetzen. Das funktioniert immer besser.
- Seien Sie präzise, wenn Sie den Quellcode ändern. Wählen Sie nach Möglichkeit den relevanten Teil des Codes im Editor aus und drücken Sie Strg+L, um ihn als Kontext in den Chat einzufügen.
- Fügen Sie auch einen Verweis auf die Datei hinzu, die Sie im Chat erwähnen, damit sich der KI-Agent auf den relevanten Teil des Codes konzentrieren kann und keine Änderungen an anderen Stellen vornimmt.
- Ich neige dazu, den KI-Agenten zu vermenschlichen, da er beharrlich "wir", "unser Code" verwendet und "möchtest du, dass ich..." fragt. Dies dient auch dazu, meine Überlebenschancen zu verbessern, falls (oder [wenn](https://ai-2027.com/)) Skynet ein Bewusstsein erlangt und der Terminator erfunden wird.
- Verwenden Sie manchmal [Gemini](https://gemini.google.com/app), [Deepseek](https://chat.deepseek.com/), [ChatGPT](https://chat.openai.com/), [Manus](https://manus.im/app),..., um Prompts mit besseren Anweisungen für den KI-Agenten zu generieren.
