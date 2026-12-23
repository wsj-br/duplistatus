# Server {/* #server */}

Verwenden Sie diese Seite, um jedem Server einen Alias zu geben, eine beschreibende Notiz hinzuzufügen und die Web-Adresse seiner duplicati-Oberfläche festzulegen.

Administratoren können auch neben **Servergruppen verwalten** auf [**Neuen Server einrichten**](#set-up-new-server) klicken, um eine Verbindung zu einem duplicati-Server herzustellen, die HTTP-Berichtseinstellungen anzuwenden und optional dessen vorhandene Backup-Protokolle zu sammeln.

![Server-Einstellungen](../../assets/screen-settings-server.png)

| Einstellung | Beschreibung |
|:--------------------------------|:---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Servername** | Der in duplicati konfigurierte Servername. Ein <IIcon2 icon="lucide:key-round" color="#42A5F5"/>-Symbol erscheint, wenn ein Passwort für den Server festgelegt ist. Der Name stammt aus der `--machine-name`, die in Backup-Protokollen gemeldet wird, und wird aktualisiert, sobald er sich in duplicati ändert; das [Backup-Protokolle sammeln](../collect-backup-logs.md#how-the-collection-process-works) benennt einen bestehenden Server nicht um. Wenn zwei Server denselben Namen melden, wird der spätere mit einem nummerierten Suffix gespeichert (zum Beispiel `oc-micro (2)`). Um die Anzeige eines Servers zu ändern, legen Sie einen **Alias** fest. |
| **Alias**                       | Ein benutzerfreundlicher, lesbarer Name für den Server. Wenn Sie den Mauszeiger über einen Alias bewegen, wird der Servername angezeigt. Wo es zur Vermeidung von Verwechslungen hilfreich ist, werden beide als **Alias (Servername)** angezeigt.                     |
| **Notiz** | Freitext zur Beschreibung des Servers, wie z. B. dessen Zweck oder Standort. Wenn festgelegt, wird er neben dem Servernamen oder Alias angezeigt. |
| **Version** | Die duplicati-Version aus dem letzten Backup-Protokoll, mit derselben Farbe und demselben Tooltip wie auf dem [Dashboard](../dashboard.md#duplicati-server-version). Gedimmter Text bedeutet, dass die Version aktuell oder unbekannt ist; Gelb bedeutet, dass sie veraltet ist. |
| **Web-Oberflächenadresse (URL)** | Die URL der Web-Oberfläche des duplicati-Servers. Sowohl `HTTP`- als auch `HTTPS`-URLs werden unterstützt. |
| **Status** | Das Ergebnis des letzten Verbindungstests oder der letzten Sammlung von Backup-Protokollen. |
| **Aktionen** | Testen Sie die Verbindung, öffnen Sie die duplicati-Oberfläche, sammeln Sie Backup-Protokolle oder legen Sie ein Passwort fest. Siehe [Verfügbare Aktionen für jeden Server](#available-actions-for-each-server). |

<br/>

:::note
Wenn die Web-Oberflächenadresse (URL) nicht festgelegt ist, ist die <SvgIcon svgFilename="duplicati_logo.svg" />-Schaltfläche auf jeder Seite deaktiviert und der Server wird nicht unter [duplicati-Konfiguration](../duplicati-configuration.md) <SvgButton svgFilename="duplicati_logo.svg" href="../duplicati-configuration"/> aufgeführt.
:::

<br/>

## Neuen Server einrichten {/* #set-up-new-server */}

Administratoren können **duplistatus** direkt von dieser Seite aus mit einem duplicati-Server verbinden. Klicken Sie neben **Servergruppen verwalten** auf **Neuen Server einrichten**. Die Schaltfläche wird auch angezeigt, wenn noch keine Server registriert sind und das leere Dashboard hierher verlinkt. Sie können denselben Dialog verwenden, um die Berichtseinstellungen eines bereits registrierten Servers zu aktualisieren.

![Neuen Server einrichten](../../assets/screen-setup-server-modal.png)

1. Behalten Sie unter **Server auswählen** **+ Neuer Server** bei oder wählen Sie einen registrierten Server aus, um dessen Berichtseinstellungen zu aktualisieren.
2. Geben Sie den duplicati-**Hostname** (Name oder IP-Adresse) und **Port** (Standard `8200`) ein.
3. Geben Sie das duplicati-**Passwort** ein. Lassen Sie dieses Feld bei einem registrierten Server, für den bereits ein Passwort gespeichert ist, leer, es sei denn, das Passwort wurde geändert.
4. Prüfen Sie die **duplistatus-URL**. Sie ist standardmäßig auf die `/api/upload`-Adresse dieses **duplistatus**-Servers eingestellt, und duplicati muss diese erreichen können. Wenn [API-Schlüssel](api-keys-settings.md) erforderlich sind, hängen Sie `?api_key=` gefolgt von einem Schlüssel mit Upload-Bereich an.
5. Ändern Sie optional die **Maximale Protokollzeilen** (Standard `500`). Geben Sie `0` für keine Begrenzung ein.
6. Lassen Sie **Backup-Protokolle jetzt sammeln** aktiviert, um den vorhandenen Backup-Verlauf sofort zu importieren.
7. Klicken Sie auf **Server einrichten**.

**duplistatus** verbindet sich dann mit duplicati, schreibt die HTTP-Berichtsoptionen, die zu seiner duplicati-Version passen, und registriert den server. Es setzt `--send-http-log-level=Information` und `--allow-paths-in-log-messages=True` und konfiguriert die JSON-Berichterstattung mit entweder `--send-http-json-urls` oder `--send-http-url`. Wenn Sie diese Optionen lieber selbst anwenden möchten, siehe [Duplicati Server Configuration](../../installation/duplicati-server-configuration.md).

Ab duplicati 2.4 und neuer verfügt eine Neuinstallation möglicherweise noch nicht über eine `machine-id`. In diesem Fall registriert **Neuen Server einrichten** den Server unter seinem gemeldeten Computernamen und ersetzt diese temporäre ID, sobald der erste Sicherungsbericht eingeht. Siehe [Backup-Protokolle sammeln](../collect-backup-logs.md#troubleshooting-collection-issues).

## Servergruppen {/* #server-groups */}

Sobald mindestens eine Gruppe einen Server enthält, wird die Liste in denselben ausklappbaren Gruppen wie bei der Backup-Überwachung angezeigt. Bis dahin handelt es sich um eine einfache Liste. **Servergruppen verwalten**, neben **Alle abrufen**, öffnet [Server Groups](server-groups-settings.md).

Neue Server starten als Nicht gruppiert, es sei denn, ihr erster Bericht geht über einen [group-scoped upload key](api-keys-settings.md) ein; in diesem Fall werden sie direkt dieser Gruppe hinzugefügt. Wenn ein Server erstmals über **Backup-Protokolle sammeln** registriert wird, weisen Sie ihn der Gruppe zu, bevor Sie den Upload-Schlüssel dieser Gruppe verwenden. Sie können das Dashboard auch [nach Gruppen filtern](../dashboard.md#server-filtering).

## Verfügbare Aktionen für jeden Server {/* #available-actions-for-each-server */}

| Schaltfläche                                                                                                      | Beschreibung                                                                                         |
|:------------------------------------------------------------------------------------------------------------|:----------------------------------------------------------------------------------------------------|
| <IconButton icon="lucide:play" label="Testen"/>                                                               | Testen Sie die Verbindung zum duplicati-server.                                                        |
| <SvgButton svgFilename="duplicati_logo.svg" /> | Öffnen der Web-Oberfläche des duplicati-Servers in einem neuen Browser-Tab. |
| <IconButton icon="lucide:download" /> | Backup-Protokolle vom duplicati-Server sammeln. |
| <IconButton icon="lucide:rectangle-ellipsis" /> &nbsp; oder <IIcon2 icon="lucide:key-round" color="#42A5F5"/> | Legen Sie das Passwort fest oder ändern Sie es, das zum Sammeln von Sicherungsprotokollen verwendet wird. Das Schlüsselsymbol wird angezeigt, wenn ein Passwort festgelegt ist. |

<br/>

:::info[WICHTIG]

Aus Sicherheitsgründen können Sie nur:
- Ein Neues Passwort für den server festlegen
- Das vorhandene Passwort entfernen (Löschen)

Das Passwort wird verschlüsselt in der Datenbank gespeichert und niemals in der Benutzeroberfläche angezeigt.
:::

<br/>

## Verfügbare Aktionen für alle Server {/* #available-actions-for-all-servers */}

| Schaltfläche                                                     | Beschreibung                                     |
|:-----------------------------------------------------------|:------------------------------------------------|
| <IconButton label="Speichern" />                        | Speichern Sie Ihre Änderungen an den server-Einstellungen.       |
| <IconButton icon="lucide:fast-forward" label="Testen"/>  | Testen der Verbindung zu allen duplicati-Servern.   |
| <IconButton icon="lucide:import" label="Alle abrufen (#)"/> | Sammeln Sie Sicherungsprotokolle von allen duplicati-servern. Die Zahl zeigt an, wie viele server abgerufen werden. |
| <IconButton icon="lucide:server-plus" label="Neuen Server einrichten"/> | Verbinden Sie sich mit einem duplicati-server, wenden Sie die HTTP-Berichtseinstellungen an und sammeln Sie optional Sicherungsprotokolle. Nur für Administratoren verfügbar. Siehe [Set up new server](#set-up-new-server). |
| <IconButton icon="lucide:folder-tree" label="Servergruppen verwalten"/> | Öffnen Sie [Server Groups](server-groups-settings.md). Nur für Administratoren verfügbar. |

<br/>
