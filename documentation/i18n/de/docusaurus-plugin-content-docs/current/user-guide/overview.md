# Übersicht {/* #overview */}

Willkommen im Benutzerhandbuch für duplicati. Dieses umfassende Dokument enthält detaillierte Anweisungen zur Verwendung von duplicati, um Ihre Duplicati-Sicherungsvorgänge über mehrere Server hinweg zu überwachen und zu verwalten.

## Was ist duplicati? {/* #what-is-duplistatus */}

duplicati ist ein leistungsstarkes Überwachungs-Dashboard, das speziell für Duplicati-Sicherungssysteme entwickelt wurde. Es bietet:

- Zentralisierte Überwachung mehrerer Duplicati-Server über eine einzige Schnittstelle
- Echtzeit-Statusverfolgung aller Sicherungsvorgänge
- Automatisierte Erkennung überfälliger Backups mit konfigurierbaren Warnungen
- Umfassende Metriken und Visualisierung der Sicherungsleistung
- Flexibles Benachrichtigungssystem via NTFY und E-Mail
- [Servergruppen](settings/server-groups-settings.md) für das Dashboard, Benutzerzugriff, Gruppen-E-Mail und eine separate Tägliche Zusammenfassung
- Optionale [Sicherheitskonfiguration](../installation/security-configuration.md)-Funktionen
- Mehrsprachige Unterstützung (Englisch, Französisch, Deutsch, Spanisch, Brasilianisches Portugiesisch, Hindi und vereinfachtes Chinesisch).

## Installation {/* #installation */}

Für Voraussetzungen und detaillierte Installationsanweisungen lesen Sie bitte das [Installationshandbuch](../installation/installation.md).

## Zugriff auf das Dashboard {/* #accessing-the-dashboard */}

Nach erfolgreicher Installation greifen Sie über die folgenden Schritte auf die duplicati-Weboberfläche zu:

1. Öffnen Sie Ihren bevorzugten Webbrowser
2. Navigieren Sie zu `http://your-server-ip:9666`
   - Ersetzen Sie `your-server-ip` durch die tatsächliche IP-Adresse oder den Hostname Ihres duplicati-Servers
   - Der Standard-Port ist `9666`
3. Sie werden auf eine Anmeldeseite weitergeleitet.

Verwenden Sie diese Anmeldedaten für die erste Verwendung (oder nach einem Upgrade von Versionen vor 0.9.x):
    - Benutzername: `admin`
    - Passwort: `Duplistatus09`

Wählen Sie die Sprache der Benutzeroberfläche in der oberen rechten Ecke <IconButton icon="lucide:languages" label="Sprache" /> oder in <IconButton icon="lucide:user" label="Benutzername" /> nach der Anmeldung (siehe unten).

4. Nach der Anmeldung wird das Haupt-Dashboard automatisch angezeigt (bei der ersten Verwendung ohne Daten)

## Übersicht der Benutzeroberfläche {/* #user-interface-overview */}

duplicati bietet ein intuitives Dashboard zur Überwachung von Duplicati-Sicherungsvorgängen in Ihrer gesamten Infrastruktur.

![Dashboard-Übersicht](../assets/screen-main-dashboard-card-mode.png)

Die Benutzeroberfläche ist in mehrere Hauptbereiche unterteilt, um eine klare und umfassende Überwachung zu ermöglichen:

1. [Anwendungs-Symbolleiste](#application-toolbar): Schneller Zugriff auf wichtige Funktionen und Konfigurationen
2. [Dashboard-Zusammenfassung](dashboard.md#dashboard-summary): Übersichtsstatistiken für alle überwachten Server
3. Server-Übersicht: [Karten-Layout](dashboard.md#cards-layout) oder [Tabellen-Layout](dashboard.md#table-layout) mit dem neuesten Status aller Backups, einschließlich der [Duplicati-Server-Version](dashboard.md#duplicati-server-version) aus dem zuletzt empfangenen Backup-Protokoll
4. [Details zu Überfälligkeit](dashboard.md#overdue-details): Visuelle Warnungen für überfällige Backups mit detaillierten Informationen beim Überfahren mit der Maus
5. [Verfügbare Backup-Versionen](dashboard.md#available-backup-versions): Klicken Sie auf das blaue Symbol, um die am Ziel verfügbaren Backup-Versionen anzuzeigen
6. [Backup-Metriken](backup-metrics.md): Interaktive Diagramme zur Darstellung der Backup-Leistung im Zeitverlauf
7. [Server-Details](server-details.md): Umfassende Liste der aufgezeichneten Backups für bestimmte Server, einschließlich detaillierter Statistiken
8. [Backup-Details](server-details.md#backup-details): Detaillierte Informationen zu einzelnen Backups, einschließlich Ausführungsprotokollen, Warnungen und Fehler

## Anwendungs-Symbolleiste {/* #application-toolbar */}

Die Anwendungs-Symbolleiste bietet bequemen Zugriff auf wichtige Funktionen und Einstellungen, die für einen effizienten Arbeitsablauf organisiert sind.

![Anwendungs-Symbolleiste](../assets/duplistatus_toolbar.svg)

<table>
  <thead>
    <tr>
      <th style={{whiteSpace: 'nowrap'}}>Schaltfläche</th>
      <th>Beschreibung</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:search" /> &nbsp; Filter</td>
      <td>Server nach ID, URL oder Backup-Job-Name suchen und filtern.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:rotate-ccw" /> &nbsp; Bildschirm aktualisieren</td>
      <td>Eine sofortige manuelle Bildschirmaktualisierung aller Daten ausführen</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton label="Automatische Aktualisierung" /></td>
      <td>Automatische Aktualisierungsfunktion aktivieren oder deaktivieren. Konfigurieren unter [Anzeigeeinstellungen](settings/display-settings.md) <br/> _Rechtsklick_, um die Seite Anzeigeeinstellungen zu öffnen</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="ntfy.svg" /> &nbsp; NTFY öffnen</td>
      <td>Den konfigurierten NTFY-Server für Ihr Benachrichtigungsthema öffnen. <br/> _Rechtsklick_, um einen QR-Code anzuzeigen, mit dem Sie Ihr Gerät konfigurieren können, um Benachrichtigungen von duplistatus zu empfangen.</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><SvgButton svgFilename="duplicati_logo.svg" href="duplicati-configuration" /> &nbsp; [duplicati-Konfiguration](duplicati-configuration.md)</td>
      <td>Die Weboberfläche des ausgewählten duplicati-Servers öffnen <br/> _Rechtsklick_, um die duplicati-Legacy-UI (`/ngax`) in einem neuen Tab zu öffnen</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:download" href="collect-backup-logs" /> &nbsp; [Backup-Protokolle sammeln](collect-backup-logs.md)</td>
      <td>Mit duplicati-Servern verbinden und Sicherungsprotokolle abrufen <br/> _Rechtsklick_, um Protokolle für alle konfigurierten Server zu sammeln</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:siren" tone="alert" href="delivery-failures" /> &nbsp; [Zustellungsfehler](delivery-failures.md)</td>
      <td>Wird Administratoren angezeigt, wenn die E-Mail- oder NTFY-Zustellung fehlschlägt. Wenn keine Fehler protokolliert sind, ist die Schaltfläche ausgeblendet. Siehe [Zustellungsfehler](delivery-failures.md).</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:settings" href="settings/backup-notifications-settings" /> &nbsp; [Einstellungen](settings/backup-notifications-settings.md)</td>
      <td>Benachrichtigungen, Backup-Überwachung, SMTP-Server und Benachrichtigungsvorlagen konfigurieren</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:user" label="Benutzername" /></td>
      <td>Den verbundenen Benutzer und Benutzertyp (`Admin`, `User`) anzeigen; klicken für das Benutzermenü (enthält Sprachauswahl). Weitere Informationen unter [Benutzerverwaltung](settings/user-management-settings.md)</td>
    </tr>
    <tr>
      <td style={{whiteSpace: 'nowrap'}}><IconButton icon="lucide:book-open-text" href="overview" /> &nbsp; Benutzerhandbuch</td>
      <td>Das [Benutzerhandbuch](overview.md) für den Bereich öffnen, den Sie gerade betrachten. Der Tooltip zeigt „Hilfe für [Page Name]“ an, um anzuzeigen, welche Dokumentation geöffnet wird.</td>
    </tr>
  </tbody>
</table>

### Benutzerverwaltung {/* #user-menu */}

Ein Klick auf die Benutzerschaltfläche öffnet ein Dropdown-Menü mit benutzerspezifischen Optionen. Die Menüoptionen unterscheiden sich je nachdem, ob Sie als Admin oder als normaler Benutzer angemeldet sind. Beide Rollen können die Sprache der Benutzeroberfläche über das Untermenü **Sprache** ändern. Die ausgewählte Sprache wird pro Benutzer in diesem Browser gespeichert (nicht als systemweite Einstellung), sodass verschiedene Konten unterschiedliche Sprachen beibehalten können. Unterstützte Sprachen: Englisch, Französisch, Deutsch, Spanisch, brasilianisches Portugiesisch, Hindi und vereinfachtes Chinesisch.

<table>
  <tr>
    <th>Admin</th>
    <th>Benutzer</th>
  </tr>
  <tr>
    <td style={{verticalAlign: 'top'}}>![Benutzermenü - Admin](../assets/screen-user-menu-admin.png)</td>
    <td style={{verticalAlign: 'top'}}>![Benutzermenü - Benutzer](../assets/screen-user-menu-user.png)</td>
  </tr>
</table>

## Essential Configuration {/* #essential-configuration */}

1. Konfigurieren Sie Ihre [duplicati-Server](../installation/duplicati-server-configuration.md), um Backup-Protokollmeldungen an duplistatus zu senden (erforderlich).
2. Backup-Protokolle sammeln – verwenden Sie die Funktion [Backup-Protokolle sammeln](collect-backup-logs.md), um die Datenbank mit historischen Sicherungsdaten von all Ihren duplicati-Servern zu füllen. Dies aktualisiert auch automatisch die Intervalle der Backup-Überwachung basierend auf der Konfiguration jedes Servers.
3. Servereinstellungen konfigurieren – richten Sie Server-Aliase und Notizen unter [Einstellungen → Server](settings/server-settings.md) ein, um Ihr Dashboard informativer zu gestalten.
4. NTFY-Einstellungen konfigurieren – richten Sie Benachrichtigungen über NTFY unter [Einstellungen → NTFY](settings/ntfy-settings.md) ein.
5. E-Mail-Einstellungen konfigurieren – richten Sie E-Mail-Benachrichtigungen unter [Einstellungen → E-Mail](settings/email-settings.md) ein.
6. Backup-Benachrichtigungen konfigurieren – richten Sie Benachrichtigungen pro Sicherung oder pro Server unter [Einstellungen → Backup-Benachrichtigungen](settings/backup-notifications-settings.md) ein.
7. Zugriff optional einschränken – erstellen Sie [API-Schlüssel](settings/api-keys-settings.md) und/oder [IP-Allowlists](settings/ip-allowlist-settings.md), wenn Sie `/api/upload` und die Admin-Oberfläche schützen möchten. Beide sind standardmäßig Aus.

<br/>

:::info[WICHTIG]
Denken Sie daran, die duplicati-Server so zu konfigurieren, dass sie Sicherungsprotokolle an duplistatus senden, wie im Abschnitt [duplicati-Konfiguration](../installation/duplicati-server-configuration.md) beschrieben.
:::

<br/>

:::note
 Alle Produktnamen, Logos und Marken sind Eigentum ihrer jeweiligen Inhaber. Symbole und Namen werden nur zu Identifikationszwecken verwendet und implizieren keine Unterstützung.
:::

<small>

> **Notiz zu UI- und Dokumentationsübersetzungen:** Alle Schnittstellen- und Dokumentationssprachen außer Englisch (UK) wurden mit KI unter Verwendung von [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/) übersetzt; die Formulierung kann ungenau sein oder Fehler enthalten.

</small>
