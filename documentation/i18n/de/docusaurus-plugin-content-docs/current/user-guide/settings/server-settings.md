# Server {/* #server */}

Sie können hier einen alternativen Namen (Alias) für Ihre Server, eine Notiz zur Beschreibung der Funktion sowie die Web-Adressen Ihrer duplicati-Server konfigurieren.

![Server-Einstellungen](../../assets/screen-settings-server.png)

| Einstellung | Beschreibung |
|:---|:---|
| **Servername** | Der im duplicati-Server konfigurierte Servername. Ein <IIcon2 icon="lucide:key-round" color="#42A5F5"/> wird angezeigt, wenn ein Passwort für den Server festgelegt ist. Der Name folgt dem `--machine-name`, der in Backup-Protokollen gemeldet wird, und wird aktualisiert, wenn er sich in duplicati ändert; das [Backup-Protokolle sammeln](../collect-backup-logs.md#how-the-collection-process-works) benennt einen bestehenden Server nicht um. Wenn zwei Server denselben Namen melden, wird der spätere mit einem nummerierten Suffix gespeichert (zum Beispiel `oc-micro (2)`). Verwenden Sie den **Alias**, um die Anzeige des Servers zu ändern. |
| **Alias** | Ein Spitzname oder ein für Menschen lesbarer Name Ihres Servers. Wenn Sie mit der Maus über einen Alias fahren, wird dessen Name angezeigt; in einigen Fällen wird zur Verdeutlichung der Alias und der Name in Klammern angezeigt. |
| **Notiz** | Freitext zur Beschreibung der Serverfunktionalität, des Installationsortes oder anderer Informationen. Wenn konfiguriert, wird dies neben dem Namen oder Alias des Servers angezeigt. |
| **Version** | Die duplicati-Version aus dem neuesten Backup-Protokoll, mit derselben Farbe und demselben Tooltip wie im [Dashboard](../dashboard.md#duplicati-server-version). Abgeblendeter Text bedeutet aktuell oder nicht verfügbar; gelbe Warnfarbe bedeutet veraltet. |
| **Web-Oberflächenadresse (URL)** | Konfigurieren Sie die URL für den Zugriff auf die Benutzeroberfläche des duplicati-Servers. Sowohl `HTTP` als auch `HTTPS` URLs werden unterstützt. |
| **Status** | Zeigt die Ergebnisse des Tests oder des Sammelns von Backup-Protokollen an. |
| **Aktionen** | Sie können testen, die duplicati-Oberfläche öffnen, Protokolle sammeln und ein Passwort festlegen; siehe unten für weitere Details. |

<br/>
:::note
Wenn die Web-Oberflächenadresse (URL) nicht konfiguriert ist, ist die Schaltfläche <SvgIcon svgFilename="duplicati_logo.svg" /> auf allen Seiten deaktiviert und der Server wird nicht in der Liste [duplicati-Konfiguration](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/> angezeigt.
:::

<br/>

## Servergruppen {/* #server-groups */}

Wenn mindestens eine Gruppe einen Server enthält, verwendet die Liste dieselben ausklappbaren Gruppen wie die Backup-Überwachung. **Servergruppen verwalten** befindet sich neben **Änderungen speichern** und öffnet [Servergruppen](server-groups-settings.md). Bis eine Gruppe einen Server enthält, bleibt die Seite eine einfache Liste.

Neu entdeckte Server sind anfangs nicht gruppiert. Das Dashboard kann nach diesen Gruppen filtern. Siehe [Server-Filterung](../dashboard.md#server-filtering).

## Verfügbare Aktionen für jeden Server {/* #available-actions-for-each-server */}

| Schaltfläche | Beschreibung |
|:---|:---|
| <IconButton icon="lucide:play" label="Testen"/> | Testen der Verbindung zum duplicati-Server. |
| <SvgButton svgFilename="duplicati_logo.svg" /> | Öffnen der Web-Oberfläche des duplicati-Servers in einem neuen Browser-Tab. |
| <IconButton icon="lucide:download" /> | Backup-Protokolle vom duplicati-Server sammeln. |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; oder <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Ändern oder Festlegen eines Passworts für den duplicati-Server für gesammelte Sicherungen. |

<br/>

:::info[WICHTIG]

Um Ihre Sicherheit zu gewährleisten, können Sie nur die folgenden Aktionen ausführen:
- Ein Passwort für den Server festlegen
- Das Passwort vollständig entfernen (löschen)
 
Das Passwort wird verschlüsselt in der Datenbank gespeichert und niemals in der Benutzeroberfläche angezeigt.
:::

<br/>

## Verfügbare Aktionen für alle Server {/* #available-actions-for-all-servers */}

| Button                                                     | Beschreibung                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Speichern" />                        | Speichern der an den Server-Einstellungen vorgenommenen Änderungen.   |
| <IconButton icon="lucide:fast-forward" label="Testen"/>  | Testen der Verbindung zu allen duplicati-Servern.   |
| <IconButton icon="lucide:import" label="Alle abrufen (#)"/> | Backup-Protokolle von allen duplicati-Servern abrufen. |

<br/>
