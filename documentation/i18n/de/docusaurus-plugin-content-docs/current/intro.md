# Willkommen bei duplistatus {/* #welcome-to-duplistatus */}

**duplistatus** - Überwachen Sie mehrere [Duplicati-Server](https://github.com/duplicati/duplicati) über ein einziges Dashboard

## Funktionen {/* #features */}

- **Schnelleinrichtung**: Einfache containerbasierte Bereitstellung mit Images auf Docker Hub und GitHub.
- **Einheitliches Dashboard**: Status der Sicherung, Verlauf, duplicati-Version und Details für alle Server an einem Ort anzeigen.
- **Servergruppen**: Jeden Server einer benannten Gruppe zuweisen oder nicht gruppiert lassen. Filtern Sie das Dashboard, gewähren Sie einem Benutzer oder einem neuen API-Schlüssel Zugriff auf eine Gruppe und legen Sie separate Empfänger für Sicherungswarnungen und tägliche Zusammenfassungen der Gruppe fest.
- **Backup-Überwachung**: Automatisierte Überprüfung und Benachrichtigung bei überfälligen geplanten Sicherungen.
- **Data Visualisation & Logs**: Diagramme und Protokolle aus eingehenden duplicati-Berichten mit bedarfsgesteuerter Erfassung historischer Protokolle.
- **Notifications & Alerts**: Integrierte Unterstützung für NTFY und SMTP-E-Mail für Backup-Warnungen, einschließlich Benachrichtigungen bei überfälligen Sicherungen.
- **User Management**: Anmeldung mit Admin- und Benutzerrollen, konfigurierbare Passwortrichtlinien, Kontosperrung und Benutzerverwaltung.
- **Security Configuration**: Optionaler zusätzlicher Schutz, API-Schlüssel für duplicati-Uploads und Homepage-Widgets (mit Upload-Größen- und Ratenbegrenzungen), unabhängige IP-Zulassungslisten für die Admin-Oberfläche und die Externe APIs, Anti-Spoofing-Schutz sowie Anleitungen für HTTPS-Reverse-Proxys.
- **Audit-Protokollierung**: Überprüfen Sie aufgezeichnete Ereignisse wie Anmeldungen, Konfigurationsänderungen und Benachrichtigungszustellungen mit Filter-, Export- und konfigurierbaren Aufbewahrungsfunktionen.
- **Anwendungsprotokoll-Viewer**: Admin-Schnittstelle zum Anzeigen, Suchen und Exportieren von Anwendungsprotokollen direkt über die Weboberfläche mit Funktionen zur Echtzeitüberwachung.
- **Mehrsprachige Unterstützung**: Benutzeroberfläche und Dokumentation verfügbar in Englisch, Französisch, Deutsch, Spanisch, brasilianischem Portugiesisch, Hindi und vereinfachtem Chinesisch.

## Installation {/* #installation */}

Die Anwendung kann mit Docker, Portainer Stacks oder Podman bereitgestellt werden. 
Details finden Sie im [Installationshandbuch](installation/installation.md).

- Wenn Sie von einer früheren Version aktualisieren, wird Ihre Datenbank während des Upgrade-Vorgangs automatisch [migriert](migration/version_upgrade.md).

- Wenn Sie Podman verwenden (entweder als eigenständigen Container oder innerhalb eines Pods) und benutzerdefinierte DNS-Einstellungen benötigen (z. B. für Tailscale MagicDNS, Unternehmensnetzwerke oder andere benutzerdefinierte DNS-Konfigurationen), können Sie DNS-Server und Suchdomänen manuell angeben. Weitere Details finden Sie im Installationshandbuch.

## Konfiguration der duplicati-Server (erforderlich) {/* #duplicati-servers-configuration-required */}

Sobald Ihr **duplistatus** Server betriebsbereit ist, können Administratoren jeden duplicati Server über [Neuen Server einrichten](user-guide/settings/server-settings.md) verbinden. Sie können duplicati auch selbst konfigurieren, wie im Abschnitt [duplicati-Konfiguration](installation/duplicati-server-configuration.md) des Installationshandbuchs beschrieben. Ohne diese Konfiguration empfängt das Dashboard keine Sicherungsdaten von Ihren duplicati Servern.

## Benutzerhandbuch {/* #user-guide */}

Im [Benutzerhandbuch](user-guide/overview.md) finden Sie detaillierte Anweisungen zur Konfiguration und Verwendung von **duplistatus**, einschließlich der Ersteinrichtung, der Konfiguration von Funktionen und der Fehlerbehebung.

## Screenshots {/* #screenshots */}

### Dashboard {/* #dashboard */}

![dashboard](assets/screen-main-dashboard-card-mode.png)

### Backup-Verlauf {/* #backup-history */}

![server-detail](assets/screen-server-backup-list.png)

### Backup-Details {/* #backup-details */}

![Sicherung-Details](assets/screen-backup-detail.png)

### Überfällige Backups {/* #overdue-backups */}

![überfällige Backups](assets/screen-overdue-backup-hover-card.png)

### Überfällige Benachrichtigungen auf Ihrem Telefon {/* #overdue-notifications-on-your-phone */}

![ntfy überfällige Nachricht](/img/screen-overdue-notification.png)

## API-Referenz {/* #api-reference */}

Siehe die [API Endpoints Documentation](api-reference/overview.md) für Details zu verfügbaren Endpunkten, Anfrage-/Antwortformaten und Beispielen.

## Entwicklung {/* #development */}

Anweisungen zum Herunterladen, Ändern oder Ausführen des Codes finden Sie unter [Development Setup](development/setup.md).

Dieses Projekt wurde hauptsächlich mit KI-Hilfe erstellt. Um zu erfahren wie, siehe [How I Build this Application using AI tools](development/how-i-build-with-ai).

## Credits {/* #credits */}

- Zuallererst danke an Kenneth Skovhede für die Erstellung von duplicati – diesem fantastischen Backup-Tool. Danke auch an alle Mitwirkenden.

💙 Wenn Sie [duplicati](https://www.duplicati.com) nützlich finden, ziehen Sie bitte eine Unterstützung des Entwicklers in Betracht. Weitere Details finden Sie auf deren Website oder GitHub-Seite.

- Idee/Implementierung für API-Schlüssel und IP-Allowlists von `henmohr` in Issue [#79](https://github.com/wsj-br/duplistatus/issues/79)
- duplicati SVG-Icon von https://dashboardicons.com/icons/duplicati
- NTFY SVG-Icon von https://dashboardicons.com/icons/ntfy
- GitHub SVG-Icon von https://github.com/logos

:::note
 Alle Produktnamen, Logos und Marken sind Eigentum ihrer jeweiligen Inhaber. Symbole und Namen werden nur zu Identifikationszwecken verwendet und implizieren keine Unterstützung.
:::

## Lizenz {/* #license */}

Das Projekt ist unter der [Apache License 2.0](LICENSE.md) lizenziert.

**Copyright © 2026 Waldemar Scudeller Jr.**

<small>

> **Notiz zu UI- und Dokumentationsübersetzungen:** Alle Schnittstellen- und Dokumentationssprachen außer Englisch (UK) wurden mit KI unter Verwendung von [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/) übersetzt; die Formulierung kann ungenau sein oder Fehler enthalten.

</small>
