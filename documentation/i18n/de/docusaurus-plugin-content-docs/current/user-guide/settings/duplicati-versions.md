# duplicati-Versionen {/* #duplicati-versions */}

Diese Seite zeigt die neuesten duplicati-Release-Versionen, die im **duplistatus**-Cache gespeichert sind, und ermöglicht es Administratoren zu konfigurieren, wie oft diese Versionen von GitHub aktualisiert werden.

![duplicati-Versionen](../../assets/screen-settings-duplicati-versions.png)

Der Cache wird vom [Dashboard](../dashboard.md#duplicati-server-version) und der [Server](server-settings.md)-Seite verwendet, um die Version jedes Servers farblich zu kennzeichnen und anzuzeigen, ob sie aktuell oder veraltet ist.

## Neueste Kanal-Versionen {/* #latest-channel-versions */}

Die Tabelle listet die neueste zwischengespeicherte Version für jeden duplicati-Kanal auf:

| Kanal        | Beschreibung                                      |
|:---------------|:-------------------------------------------------|
| **Stabil**     | Neuestes stabiles Release                            |
| **Beta**       | Neuestes Beta-Release                              |
| **Experimentell** | Neuestes experimentelles Release                    |
| **Canary**     | Neuestes Canary-Release                            |

Die Zeit der letzten erfolgreichen GitHub-Aktualisierung wird über der Tabelle angezeigt. Wenn ein Kanal noch nicht gefunden wurde oder der Cache noch nie aktualisiert wurde, zeigt die Seite an, dass die Version Nicht verfügbar ist.

Administratoren können auf **Jetzt aktualisieren** klicken, um die neuesten Releases sofort abzurufen. Dies erfordert nicht, dass der Cron-Dienst ausgeführt wird. Wenn GitHub nicht erreicht werden kann, behält **duplistatus** den vorherigen Cache bei.

## Zeitplan für die Versionsprüfung {/* #version-check-schedule */}

**Version im Dashboard anzeigen** schaltet das Versions-Badge in der [Dashboard](../dashboard.md#duplicati-server-version)-Kartenansicht Ein oder Aus. Die Dashboard-Tabelle zeigt immer die **Version**-Spalte an. Sie ist standardmäßig Ein und ist auch in den [Anzeigeeinstellungen](display-settings.md) verfügbar. Dies ist eine benutzerspezifische Anzeigeeinstellung.

Administratoren können wählen, wie oft **duplistatus** auf GitHub nach neuen duplicati-Releases sucht:

| Intervall           | Ausführung                                                         |
|:-------------------|:-------------------------------------------------------------|
| **Einmal täglich**     | Einmal zur konfigurierten Startzeit                            |
| **Alle 12 Stunden** | Zur Startzeit und 12 Stunden später                         |
| **Alle 6 Stunden**  | Zur Startzeit und alle 6 Stunden danach               |

Die Startzeit wird in der Zeitzone Ihres Browsers unter Verwendung desselben kompakten Zeitsteuerelements wie bei der Täglichen Zusammenfassung ausgewählt. Wählen Sie eine beliebige `HH:mm` Zeit. **duplistatus** speichert diesen Wert in UTC und der Cron-Dienst führt die Prüfung in UTC aus.

Beispiele:

- Täglich mit einer Startzeit von 06:00 Uhr wird um 06:00 Uhr ausgeführt.
- Täglich mit einer Startzeit von 06:30 Uhr wird um 06:30 Uhr ausgeführt.
- Alle 12 Stunden mit einer Startzeit von 08:15 Uhr wird um 08:15 Uhr und 20:15 Uhr ausgeführt.
- Alle 6 Stunden mit einer Startzeit von 02:45 Uhr wird um 02:45 Uhr, 08:45 Uhr, 14:45 Uhr und 20:45 Uhr ausgeführt.

Beim Start aktualisiert **duplistatus** auch den Cache, wenn dieser älter als das ausgewählte Intervall ist (24 Stunden, 12 Stunden oder 6 Stunden), auch bei einer neuen leeren Datenbank. Vorübergehende GitHub-Fehler wie HTTP 504 werden erneut versucht. Fehlgeschlagen Aktualisierungen behalten die Zuletzt zwischengespeicherten Versionen bei.

Reguläre Benutzer können die zwischengespeicherten Versionen und den Zeitplan einsehen und **Version im Dashboard anzeigen** Ein oder Aus schalten. Nur Administratoren können das Intervall oder die Startzeit ändern oder eine Aktualisierung erzwingen.

:::note
Das Ändern des Zeitplans schreibt einen `duplicati_version_check_updated` Eintrag in das [Überwachungsprotokoll](audit-logs-viewer.md). Erfolgreiche und Fehlgeschlagen GitHub-Aktualisierungen werden als `duplicati_version_refresh` mit einem Auslöser von `startup`, `cron` oder `manual` aufgezeichnet.
:::
