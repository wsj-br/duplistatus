# Übersicht {/* #overview */}

Die Seite Einstellungen bietet eine einheitliche Oberfläche zum Konfigurieren aller Aspekte von **duplistatus**. Sie können darauf zugreifen, indem Sie auf die Schaltfläche <IconButton icon="lucide:settings" /> **Einstellungen** in der [Anwendungssymbolleiste](../overview.md#application-toolbar) klicken. Beachten Sie, dass normale Benutzer ein vereinfachtes Menü mit weniger Optionen sehen als Administratoren.

## Administrator-Ansicht {/* #administrator-view */}

Administratoren sehen alle verfügbaren Einstellungen.

<table>
  <tr>
    <td>
      ![Einstellungen Seitenleiste - Admin-Ansicht](../../assets/screen-settings-left-panel-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Benachrichtigungen</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Backup-Benachrichtigungen</a>: Konfigurieren Sie die Benachrichtigungseinstellungen pro Backup</li>
            <li><a href="backup-monitoring-settings.md">Backup-Überwachung</a>: Konfigurieren Sie die Erkennung von überfälligen Backups und Warnungen</li>
            <li><a href="daily-summary-settings.md">Tägliche Zusammenfassung</a>: Optionale tägliche Momentaufnahme, die E-Mails an den Standardempfänger ersetzt (Zusätzliche Ziele bleiben bestehen)</li>
            <li><a href="notification-templates.md">Vorlagen</a>: Passen Sie die Vorlagen für Benachrichtigungsnachrichten an</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integrationen</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: Konfigurieren Sie den NTFY-Push-Benachrichtigungsdienst</li>
            <li><a href="email-settings.md">E-Mail</a>: Konfigurieren Sie SMTP-E-Mail-Benachrichtigungen</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">System</strong>
          <ul>
            <li><a href="server-settings.md">Server</a>: Verwalten Sie duplicati-Serverkonfigurationen</li>
            <li><a href="server-groups-settings.md">Servergruppen</a>: Verschieben Sie Server zwischen Gruppen und legen Sie E-Mail-Empfänger für Backups der Gruppe fest (nur für Administratoren)</li>
            <li><a href="display-settings.md">Anzeigeeinstellungen</a>: Konfigurieren Sie Design, Zeitraum des Diagramms, Diagrammstil, Format-Gebietsschema, Intervall für automatische Aktualisierung, Sortierreihenfolge der Karten, Kartenreihenfolge nach Gruppe, den Gruppennamen des Dashboards und den Wochenbeginn</li>
            <li><a href="duplicati-versions.md">duplicati-Versionen</a>: Zeigen Sie zwischengespeicherte duplicati-Release-Versionen an und konfigurieren Sie den Zeitplan für die Versionsprüfung</li>
            <li><a href="database-maintenance.md">Datenbankwartung</a>: Führen Sie eine Datenbankbereinigung durch (nur für Administratoren)</li>
            <li><a href="api-keys-settings.md">API-Schlüssel</a>: Verwalten Sie bereichsbezogene Schlüssel und externen API-Schutz (nur für Administratoren)</li>
            <li><a href="ip-allowlist-settings.md">IP-Zulassungsliste</a>: Schränken Sie die Admin-Oberfläche und externe APIs ein (nur für Administratoren)</li>
            <li><a href="user-management-settings.md">Benutzer</a>: Verwalten Sie Benutzerkonten (nur für Administratoren)</li>
            <li><a href="audit-logs-viewer.md">Überwachungsprotokoll</a>: Zeigen Sie System-Überwachungsprotokolle an</li>
            <li><a href="audit-logs-retention.md">Aufbewahrung der Audit-Protokolle</a>: Konfigurieren Sie die Aufbewahrung der Audit-Protokolle (nur für Administratoren)</li>
            <li><a href="application-logs-settings.md">Anwendungsprotokolle</a>: Zeigen Sie Anwendungsprotokolle an und exportieren Sie diese (nur für Administratoren)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Nicht-Administrator-Ansicht {/* #non-administrator-view */}

Reguläre Benutzer sehen eine begrenzte Anzahl an Einstellungen. Servernamen und Backup-Daten auf diesen Seiten folgen der Server-Berechtigung aus [Benutzer](user-management-settings.md#server-visibility).

<table>
  <tr>
    <td>
      ![Einstellungen-Seitenleiste - Nicht-Admin-Ansicht](../../assets/screen-settings-left-panel-non-admin.png)
    </td>
    <td>
      <ul>
        <li>
          <strong>Benachrichtigungen</strong>
          <ul>
            <li><a href="backup-notifications-settings.md">Backup-Benachrichtigungen</a>: Backup-spezifische Benachrichtigungseinstellungen anzeigen (schreibgeschützt)</li>
            <li><a href="backup-monitoring-settings.md">Backup-Überwachung</a>: Einstellungen für überfällige Backups anzeigen (schreibgeschützt)</li>
            <li><a href="daily-summary-settings.md">Tägliche Zusammenfassung</a>: Einstellungen für die tägliche Zusammenfassung anzeigen (schreibgeschützt)</li>
            <li><a href="notification-templates.md">Vorlagen</a>: Benachrichtigungsvorlagen anzeigen (schreibgeschützt)</li>
          </ul>
        </li><br/>
        <li>
          <strong>Integrationen</strong>
          <ul>
            <li><a href="ntfy-settings.md">NTFY</a>: NTFY-Einstellungen anzeigen (schreibgeschützt)</li>
            <li><a href="email-settings.md">E-Mail</a>: E-Mail-Einstellungen anzeigen (schreibgeschützt)</li>
          </ul>
        </li><br/>
        <li>
          <strong id="system">System</strong>
          <ul>
            <li><a href="server-settings.md">Server</a>: Serverkonfigurationen anzeigen (schreibgeschützt)</li>
            <li><a href="display-settings.md">Anzeige</a>: Design, Zeitraum des Diagramms, Diagrammstil, Format-Gebietsschema, Intervall für automatische Aktualisierung, Sortierreihenfolge der Karten und Wochenbeginn konfigurieren</li>
            <li><a href="duplicati-versions.md">duplicati-Versionen</a>: Zwischengespeicherte duplicati-Release-Versionen anzeigen (Zeitplanänderungen sind nur für Administratoren möglich)</li>
            <li><a href="audit-logs-viewer.md">Überwachungsprotokoll</a>: System-Überwachungsprotokolle anzeigen (schreibgeschützt)</li>
          </ul>
        </li>
      </ul>
    </td>
  </tr>
</table>

## Statussymbole {/* #status-icons */}

Die Seitenleiste zeigt Statussymbole neben den Integrationseinstellungen für **NTFY** und **E-Mail** an:
- <IIcon2 icon="lucide:message-square" color="green"/> <IIcon2 icon="lucide:mail" color="green"/> **Grünes Symbol**: Ihre Einstellungen sind gültig und korrekt konfiguriert
- <IIcon2 icon="lucide:message-square" color="yellow"/> <IIcon2 icon="lucide:mail" color="yellow"/> **Gelbes Symbol**: Ihre Einstellungen sind ungültig oder nicht konfiguriert

Wenn die Konfiguration ungültig ist, werden die entsprechenden Kontrollkästchen auf der Registerkarte [Backup-Benachrichtigungen](backup-notifications-settings.md) ausgegraut und Deaktiviert. Weitere Details finden Sie auf den Seiten [NTFY-Einstellungen](ntfy-settings.md) und [E-Mail-Einstellungen](email-settings.md).

<br/>

:::important
Ein grünes Symbol bedeutet nicht zwangsläufig, dass die Benachrichtigungen korrekt funktionieren. Verwenden Sie immer die verfügbaren Testfunktionen, um sicherzustellen, dass Ihre Benachrichtigungen funktionieren, bevor Sie sich auf diese verlassen. 
:::

<br/>
