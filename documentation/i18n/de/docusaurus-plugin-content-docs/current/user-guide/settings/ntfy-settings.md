# NTFY {/* #ntfy */}

[NTFY](https://github.com/binwiederhier/ntfy) ist ein einfacher Benachrichtigungsdienst, der Push-Benachrichtigungen an Ihr Telefon oder Ihren Desktop senden kann. In diesem Abschnitt können Sie die Verbindung zu Ihrem Benachrichtigungsserver und die Authentifizierung konfigurieren.

![NTFY-Einstellungen](../../assets/screen-settings-ntfy.png)

| Einstellung               | Beschreibung                                                                                                                                   |
|:----------------------|:----------------------------------------------------------------------------------------------------------------------------------------------|
| **NTFY-URL**          | Die URL Ihres NTFY-Servers (standardmäßig die öffentliche `https://ntfy.sh/`).                                                                      |
| **NTFY-Thema**        | Ein eindeutiger Bezeichner für Ihre Benachrichtigungen. Das System generiert automatisch ein zufälliges Thema, wenn das Feld leer bleibt, oder Sie können Ihr eigenes angeben. Der Link „Dieses Thema anzeigen“ öffnet das Thema unter der oben angegebenen NTFY-URL. |
| **NTFY-Zugriffstoken** | Ein optionales Zugriffstoken für authentifizierte NTFY-Server. Lassen Sie dieses Feld leer, wenn Ihr Server keine Authentifizierung erfordert.               |

<br/>

Ein <IIcon2 icon="lucide:message-square" color="green"/> grünes Symbol neben **NTFY** in der Seitenleiste bedeutet, dass Ihre Einstellungen gültig sind. Wenn das Symbol <IIcon2 icon="lucide:message-square" color="yellow"/> gelb ist, sind Ihre Einstellungen nicht gültig.
Wann die Konfiguration nicht gültig ist, sind auch die NTFY-Kontrollkästchen im Tab [**Backup-Benachrichtigungen**](backup-notifications-settings.md) ausgegraut.

## Verfügbare Aktionen {/* #available-actions */}

| Schaltfläche                                                                | Beschreibung                                                                                                  |
|:----------------------------------------------------------------------|:-------------------------------------------------------------------------------------------------------------|
| <IconButton label="Einstellungen speichern" />                                  | Speichern Sie alle an den NTFY-Einstellungen vorgenommenen Änderungen.                                                                  |
| <IconButton icon="lucide:send-horizontal" label="Test senden"/> | Senden Sie eine Testnachricht an Ihren NTFY-Server, um Ihre Konfiguration zu prüfen.                                         |
| <IconButton icon="lucide:qr-code" label="Gerät konfigurieren"/>          | Zeigen Sie einen QR-Code an, mit dem Sie Ihr Mobilgerät oder Ihren Desktop schnell für NTFY-Benachrichtigungen konfigurieren können. |

Wenn eine spätere NTFY-Zustellung fehlschlägt, sehen Administratoren eine rote Sirene in der Symbolleiste. Siehe [Zustellungsfehler](../delivery-failures.md).

## Gerät konfigurieren {/* #device-configuration */}

Sie sollten die NTFY-Anwendung auf Ihrem Gerät installieren, bevor Sie es konfigurieren ([siehe hier](https://ntfy.sh/)). Durch Klicken auf die Schaltfläche <IconButton icon="lucide:qr-code" label="Gerät konfigurieren"/> oder Rechtsklick auf das Symbol <SvgButton svgFilename="ntfy.svg" /> in der Anwendungs-Symbolleiste wird ein QR-Code angezeigt. Das Scannen dieses QR-Codes konfiguriert Ihr Gerät automatisch mit dem korrekten NTFY-Thema für Benachrichtigungen.

<br/>

<br/>

:::caution
Wenn Sie den öffentlichen **ntfy.sh**-Server ohne Zugriffstoken verwenden, kann jeder mit Ihrem Themennamen Ihre
Benachrichtigungen einsehen. 
 
Um ein gewisses Maß an Privatsphäre zu gewährleisten, wird ein zufälliges 12-stelliges Thema generiert, das über
3 Trilliarden (3.000.000.000.000.000.000.000) mögliche Kombinationen bietet, was das Erraten erschwert.

Für eine verbesserte Sicherheit sollten Sie [Zugriffstoken-Authentifizierung](https://docs.ntfy.sh/config/#access-tokens) und [Zugriffssteuerungslisten](https://docs.ntfy.sh/config/#access-control-list-acl) in Betracht ziehen, um Ihre Themen zu schützen, oder [NTFY selbst hosten](https://docs.ntfy.sh/install/#docker), um die volle Kontrolle zu behalten.

⚠️ **Sie sind für die Sicherung Ihrer NTFY-Themen verantwortlich. Bitte nutzen Sie diesen Dienst nach eigenem Ermessen.**
:::

<br/>
<br/>

:::note
 Alle Produktnamen, Logos und Marken sind Eigentum ihrer jeweiligen Inhaber. Symbole und Namen werden nur zu Identifikationszwecken verwendet und implizieren keine Unterstützung.
:::
