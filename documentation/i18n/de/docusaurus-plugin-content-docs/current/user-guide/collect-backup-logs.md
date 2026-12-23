# Backup-Protokolle sammeln {/* #collect-backup-logs */}

**duplistatus** kann Backup-Protokolle direkt von duplicati-Servern abrufen, um die Datenbank zu füllen oder fehlende Protokolldaten wiederherzustellen. Die Anwendung überspringt automatisch alle doppelten Protokolle, die bereits in der Datenbank vorhanden sind.

## Schritte zum Backup-Protokolle sammeln {/* #steps-to-collect-backup-logs */}

### Manuelles Sammeln {/* #manual-collection */}

1. Klicken Sie auf das <IconButton icon="lucide:download" /> **Backup-Protokolle sammeln**-Symbol in der [Anwendungs-Symbolleiste](overview.md#application-toolbar).

![Popup zum Sammeln von Backup-Protokollen](../assets/screen-collect-button-popup.png)

2. Server auswählen

Wenn Sie Serveradressen unter [Einstellungen → Servereinstellungen](settings/server-settings.md) konfiguriert haben, wählen Sie einen aus der Dropdown-Liste für den sofortigen Abruf aus. Wenn Sie keine Server konfiguriert haben, können Sie die duplicati-Serverdetails manuell eingeben.

3. Geben Sie die duplicati-Serverdetails ein:
    - **Hostname**: Der Hostname oder die IP-Adresse des duplicati-Servers. Sie können mehrere Hostnamen durch Kommas getrennt eingeben, zum Beispiel `192.168.1.23,someserver.local,192.168.1.89`
    - **Port**: Die vom duplicati-Server verwendete Portnummer (Standard: `8200`).
    - **Passwort**: Geben Sie bei Bedarf das Authentifizierungspasswort ein.
    - **Gesammelte JSON-Daten herunterladen**: Aktivieren Sie diese Option, um die von duplistatus gesammelten Daten herunterzuladen.
4. Klicken Sie auf **Backups sammeln**.

***Hinweise:***
- Wenn Sie mehrere Hostnamen eingeben, wird der Abruf für alle Server mit demselben Port und Passwort durchgeführt.
- **duplistatus** erkennt automatisch das beste Verbindungsprotokoll (HTTPS oder HTTP). Es versucht zuerst HTTPS (mit korrekter SSL-Validierung), dann HTTPS mit selbstsignierten Zertifikaten und schließlich HTTP als Fallback.

:::tip
<IconButton icon="lucide:download" />-Schaltflächen sind unter [Einstellungen → Backup-Überwachung](settings/backup-monitoring-settings.md) und [Einstellungen → Servereinstellungen](settings/server-settings.md) für den Abruf einzelner Server verfügbar.
:::

<br/>

### Massenabruf {/* #bulk-collection */}

_Rechtsklick_ auf die <IconButton icon="lucide:download" /> **Backup-Protokolle sammeln**-Schaltfläche in der Anwendungs-Symbolleiste, um Daten von allen konfigurierten Servern zu sammeln.

![Rechtsklick-Menü „Alle abrufen“](../assets/screen-collect-button-right-click-popup.png)

:::tip
Sie können auch die <IconButton icon="lucide:import" label="Alle abrufen"/>-Schaltfläche auf den Seiten [Einstellungen → Backup-Überwachung](settings/backup-monitoring-settings.md) und [Einstellungen → Servereinstellungen](settings/server-settings.md) verwenden, um Daten von allen konfigurierten Servern zu sammeln.
:::

## Funktionsweise des Sammelvorgangs {/* #how-the-collection-process-works */}

- **duplistatus** erkennt automatisch das beste Verbindungsprotokoll und verbindet sich mit dem angegebenen duplicati-Server.
- Es ruft den Backup-Verlauf, Protokollinformationen und Backup-Einstellungen (für die Backup-Überwachung) ab.
- Alle Protokolle, die bereits in der **duplistatus**-Datenbank vorhanden sind, werden übersprungen.
- Neue Daten werden verarbeitet und in der lokalen Datenbank gespeichert, einschließlich der in jedem Backup-Protokoll gemeldeten duplicati-Version. Die [Dashboard-Version](dashboard.md#duplicati-server-version) wird aus dem zuletzt gespeicherten Protokoll entnommen — **duplistatus** liest nicht die Version, die aktuell auf dem Server läuft. Führen Sie nach einem duplicati-Upgrade einen Abruf durch oder warten Sie auf ein neues Backup, damit das Dashboard die neue Version anzeigen kann.
- Die verwendete URL (mit dem erkannten Protokoll) wird in der lokalen Datenbank gespeichert oder aktualisiert.
- **Server-Benennung**: Ein bestehender Server behält seinen gespeicherten Namen — der Abruf benennt ihn nicht um, selbst wenn duplicati einen anderen Maschinennamen meldet (duplicati meldet oft den Betriebssystem-Hostnamen, zum Beispiel eine Docker-Container-ID). Ein neuer Server wird mit dem Namen erstellt, den duplicati meldet; wenn ein anderer Server diesen Namen bereits verwendet, wird ein nummeriertes Suffix hinzugefügt (zum Beispiel `oc-micro (2)`). Der Name folgt dem in den Backup-Protokollen gemeldeten `--machine-name`; verwenden Sie den **Alias** in den [Servereinstellungen](settings/server-settings.md), um die Anzeige des Servers zu ändern.
- Wenn die Download-Option ausgewählt ist, werden die gesammelten JSON-Daten heruntergeladen, sobald Daten vom duplicati-Server empfangen werden — selbst wenn die Protokolle die Validierung nicht bestehen oder nicht in die Datenbank importiert werden können. Der Dateiname hat folgendes Format: `[serverName]_collected_[Timestamp].json`. Der Zeitstempel verwendet das ISO 8601-Datumsformat (JJJJ-MM-TTTHH:MM:SS).
- Das Dashboard wird aktualisiert, um die neuen Informationen widerzuspiegeln.

:::note Sehen Sie nach dem Sammeln doppelte Server?
Wenn derselbe Server nach dem Sammeln von Sicherungsprotokollen (oder nach einer Neuinstallation/einem Upgrade von duplicati) mehrfach erscheint, liegt dies normalerweise an einem geänderten `machine_id` oder an einem Fehler in der duplicati-API, der die `identity`-ID und den `machine_id` vermischt. Die Lösung besteht darin, die IDs auf dem duplicati-Server anzugleichen (bearbeiten Sie `identity.txt`/`machineid.txt` oder legen Sie **duplicati → Einstellungen → Erweiterte Optionen → Machine-id** fest), duplicati neu zu starten und dann die Einträge in **duplistatus** über [Einstellungen → Datenbankwartung → Doppelte Server zusammenführen](settings/database-maintenance.md#merge-duplicate-servers) zusammenzuführen. Vollständige Schritte finden Sie unter [Doppelte Server im Dashboard](troubleshooting.md#duplicate-servers-on-the-dashboard).
:::

## Fehlerbehebung bei Sammelproblemen {/* #troubleshooting-collection-issues */}

Das Sammeln von Sicherungsprotokollen erfordert, dass der duplicati-Server von der **duplistatus**-Installation aus erreichbar ist. Wenn Probleme auftreten, prüfen Sie bitte Folgendes:

- Prüfen Sie, ob der Hostname (oder die IP-Adresse) und die Portnummer korrekt sind. Sie können dies testen, indem Sie die duplicati-Server-Benutzeroberfläche in Ihrem Browser aufrufen (z. B. `http://hostname:port`).
- Prüfen Sie, ob **duplistatus** eine Verbindung zum duplicati-Server herstellen kann. Ein häufiges Problem ist die DNS-Namensauflösung (das System kann den Server nicht über seinen Hostnamen finden). Weitere Informationen finden Sie im [troubleshooting section](troubleshooting.md#collect-backup-logs-not-working).
- Stellen Sie sicher, dass das von Ihnen angegebene Passwort korrekt ist.
- Bei duplicati 2.4+ lässt `/api/v1/systeminfo` die Option `machine-id` auf Standard leer und `/api/v1/serversettings` enthält `--machine-id` nur, wenn dies explizit überschrieben wird. Wann keine der beiden eine ID bereitstellt, weist **duplistatus** eine vorläufige Server-ID (`pending-*`) unter Verwendung des `MachineName` des Servers zu und führt sie automatisch mit der echten `machine-id` von duplicati zusammen, sobald die erste Sicherung Hochladen eintrifft.
