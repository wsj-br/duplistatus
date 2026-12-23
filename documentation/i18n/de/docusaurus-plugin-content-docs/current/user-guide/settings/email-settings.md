# E-Mail {/* #email */}

**duplistatus** unterstützt das Senden von E-Mail-Benachrichtigungen über SMTP als Alternative oder Ergänzung zu NTFY-Benachrichtigungen. Die E-Mail-Konfiguration wird jetzt über die Weboberfläche verwaltet, wobei die Daten zur Erhöhung der Sicherheit verschlüsselt in der Datenbank gespeichert werden.

![E-Mail-Einstellungen](../../assets/screen-settings-email.png)

| Einstellung                 | Beschreibung                                                      |
|:------------------------|:-----------------------------------------------------------------|
| **SMTP-Server-Hostname**    | Der SMTP-Server Ihres E-Mail-Anbieters (z. B. `smtp.gmail.com`).      |
| **SMTP-Server-Port**    | Port-Nummer (typischerweise `25` für Einfaches SMTP, `587` für STARTTLS oder `465` für Direktes SSL/TLS). Das Feld behält die eingegebenen Ziffern bei und bleibt leer, bis ein Wert Gespeichert wird. |
| **Verbindungstyp**     | Wählen Sie zwischen Einfaches SMTP, STARTTLS oder Direktes SSL/TLS. Standardmäßig ist für neue Konfigurationen Direktes SSL/TLS eingestellt. |
| **SMTP-Authentifizierung** | Umschalter zum Aktivieren oder Deaktivieren der SMTP-Authentifizierung. Wenn diese deaktiviert ist, sind Benutzername und Passwort nicht erforderlich. |
| **SMTP-Benutzername**       | Ihre E-Mail-Adresse oder Ihr Benutzername (erforderlich, wenn die Authentifizierung aktiviert ist). |
| **SMTP-Passwort**       | Ihr E-Mail-Passwort oder ein anwendungsspezifisches Passwort (erforderlich, wenn die Authentifizierung aktiviert ist). |
| **Absendername**         | Anzeigename, der als Absender in E-Mail-Benachrichtigungen erscheint (optional, standardmäßig "duplistatus"). |
| **Absenderadresse**        | E-Mail-Adresse, die als Absender angezeigt wird. Erforderlich für Einfaches SMTP-Verbindungen oder wenn die Authentifizierung Deaktiviert ist. Standardmäßig wird der SMTP-Server-Benutzername verwendet, wenn die Authentifizierung Aktiviert ist. Notiz: Einige E-Mail-Anbieter überschreiben die **Absenderadresse** mit dem **SMTP-Server-Benutzername**. |
| **Empfänger-E-Mail**     | Die E-Mail-Adresse, die Benachrichtigungen empfangen soll. Muss ein gültiges E-Mail-Format haben.

Ein <IIcon2 icon="lucide:mail" color="green"/> grünes Symbol neben **E-Mail** in der Seitenleiste bedeutet, dass Ihre Einstellungen gültig sind. Wenn das Symbol <IIcon2 icon="lucide:mail" color="yellow"/> gelb ist, sind Ihre Einstellungen ungültig oder nicht konfiguriert.

Das Symbol wird grün angezeigt, wenn alle erforderlichen Felder ausgefüllt sind: SMTP-Server-Hostname, SMTP-Server-Port, Empfänger-E-Mail und entweder (SMTP-Benutzername + Passwort, wenn Authentifizierung erforderlich ist) oder (Absenderadresse, wenn keine Authentifizierung erforderlich ist).

Wenn die Konfiguration nicht vollständig ist, wird ein gelbes Warnfeld angezeigt, das Sie darüber informiert, dass keine E-Mails gesendet werden, bis die E-Mail-Einstellungen korrekt ausgefüllt sind. Die E-Mail-Kontrollkästchen auf der Registerkarte [Backup-Benachrichtigungen](backup-notifications-settings.md) werden ebenfalls ausgegraut und mit "(Deaktiviert)" gekennzeichnet.

<br/>

## Verfügbare Aktionen {/* #available-actions */}

| Schaltfläche                                                           | Beschreibung                                              |
|:-----------------------------------------------------------------|:---------------------------------------------------------|
| <IconButton label="Einstellungen speichern" />                             | Speichert die an den NTFY-Einstellungen vorgenommenen Änderungen.              |
| <IconButton icon="lucide:mail" label="Test-E-Mail senden"/>         | Sendet eine Test-E-Mail mit der SMTP-Konfiguration. Die Test-E-Mail zeigt den SMTP-Server-Hostnamen, Port, Verbindungstyp, Authentifizierungsstatus, Benutzernamen (falls zutreffend), Empfänger-E-Mail, Absenderadresse, Absendernamen und den Test-Zeitstempel an. |
| <IconButton icon="lucide:trash-2" label="SMTP-Einstellungen löschen"/> | Löscht die SMTP-Konfiguration. Deaktiviert, während [Tägliche Zusammenfassung](daily-summary-settings.md) aktiviert ist, da dieser Modus E-Mail erfordert. |

<br/>

:::info[WICHTIG]
  Sie müssen die Schaltfläche <IconButton icon="lucide:mail" label="Test-E-Mail senden"/> verwenden, um sicherzustellen, dass Ihre E-Mail-Einrichtung funktioniert, bevor Sie sich für Benachrichtigungen darauf verlassen.

 Auch wenn Sie ein grünes <IIcon2 icon="lucide:mail" color="green"/> Symbol sehen und alles konfiguriert aussieht, werden E-Mails möglicherweise nicht gesendet.
 
 **duplistatus** prüft nur, ob Ihre SMTP-Einstellungen ausgefüllt sind, nicht, ob E-Mails tatsächlich zugestellt werden können.

 Wenn die Zustellung später fehlschlägt, sehen Administratoren eine rote Sirene in der Symbolleiste. Siehe [Zustellungsfehler](../delivery-failures.md).
:::

<br/>

## Gängige SMTP-Anbieter {/* #common-smtp-providers */}

**Gmail:**

- Host: `smtp.gmail.com`
- Port: `587` (STARTTLS) oder `465` (Direktes SSL/TLS)
- Verbindungstyp: STARTTLS für Port 587, Direktes SSL/TLS für Port 465
- Benutzername: Ihre Gmail-Adresse
- Passwort: Verwenden Sie ein App-Passwort (nicht Ihr reguläres Passwort). Generieren Sie eines unter https://myaccount.google.com/apppasswords
- Authentifizierung: Erforderlich

**Outlook/Hotmail:**

- Host: `smtp-mail.outlook.com`
- Port: `587`
- Verbindungstyp: STARTTLS
- Benutzername: Ihre Outlook-E-Mail-Adresse
- Passwort: Ihr Kontopasswort
- Authentifizierung: Erforderlich

**Yahoo Mail:**

- Host: `smtp.mail.yahoo.com`
- Port: `587`
- Verbindungstyp: STARTTLS
- Benutzername: Ihre Yahoo-E-Mail-Adresse
- Passwort: Verwenden Sie ein App-Passwort
- Authentifizierung: Erforderlich

### Security Best Practices {/* #security-best-practices */}

- Erwägen Sie die Verwendung eines dedizierten E-Mail-Kontos für Benachrichtigungen
 - Testen Sie Ihre Konfiguration über die Schaltfläche "Test-E-Mail senden"
 - Einstellungen werden verschlüsselt und sicher in der Datenbank gespeichert
 - **Verwenden Sie verschlüsselte Verbindungen** - STARTTLS und Direktes SSL/TLS werden für den Produktionseinsatz empfohlen
 - Einfaches SMTP-Verbindungen (Port 25) sind für vertrauenswürdige lokale Netzwerke verfügbar, werden jedoch für den Produktionseinsatz über nicht vertrauenswürdige Netzwerke nicht empfohlen
