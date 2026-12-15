# Willkommen bei duplistatus {/* #welcome-to-duplistatus */}

**duplistatus** - Überwachen Sie mehrere [Duplicati-Server](https://github.com/duplicati/duplicati) über ein einziges Dashboard

## Funktionen {/* #features */}

- **Schnelle Einrichtung**: Einfache containerisierte Bereitstellung, mit Images auf Docker Hub und GitHub verfügbar.
- **Vereinigtes Dashboard**: Zeigen Sie Backup-Status, Verlauf, duplicati-Version und Details für alle Server an einem Ort an.
- **Servergruppen**: Weisen Sie jeden Server einer benannten Gruppe zu oder lassen Sie ihn Nicht gruppiert. Filtern Sie das Dashboard, beschränken Sie ein Benutzerkonto auf eine Gruppe, senden Sie die Tägliche Zusammenfassung dieser Gruppe und begrenzen Sie einen neuen API-Schlüssel auf die Gruppe.
- **Backup-Überwachung**: Automatisierte Prüfung und Alarmierung bei überfälligen geplanten Backups.
- **Datenvisualisierung & Protokolle**: Interaktive Diagramme und automatische Protokollsammlung von duplicati-Servern.
- **Benachrichtigungen & Warnungen**: Integrierte Unterstützung für NTFY und SMTP-E-Mail für Backup-Warnungen, einschließlich Benachrichtigungen für überfällige Backups.
- **Benutzerverwaltung**: Anmeldung mit Admin- und Benutzerrollen, konfigurierbare Passwortrichtlinien, Kontosperrung und Benutzerverwaltung.
- **Sicherheitskonfiguration**: Optionaler zusätzlicher Schutz, API-Schlüssel für duplicati-Uploads und Homepage-Widgets (mit Upload-Größen- und Ratenbegrenzungen), unabhängige IP-Zulassungslisten für die Admin-Oberfläche und die externen APIs, Anti-Spoofing-Schutz und Anleitungen für HTTPS-Reverse-Proxys.
- **Audit-Protokollierung**: Vollständiger Audit-Pfad aller Systemänderungen und Benutzeraktionen mit erweiterten Filtern, Exportfunktionen und konfigurierbaren Aufbewahrungszeiträumen.
- **Anwendungsprotokoll-Viewer**: Admin-Oberfläche zum Anzeigen, Suchen und Exportieren von Anwendungsprotokollen direkt über die Weboberfläche mit Echtzeit-Überwachungsfunktionen.
- **Mehrsprachige Unterstützung**: Oberfläche und Dokumentation verfügbar in Englisch, Französisch, Deutsch, Spanisch, brasilianischem Portugiesisch, Hindi und vereinfachtem Chinesisch.

## Installation {/* #installation */}

Die Anwendung kann mit Docker, Portainer Stacks oder Podman bereitgestellt werden. 
Details finden Sie im [Installationshandbuch](installation/installation.md).

- Wenn Sie von einer früheren Version aktualisieren, wird Ihre Datenbank während des Upgrade-Vorgangs automatisch [migriert](migration/version_upgrade.md).

- Wenn Sie Podman verwenden (entweder als eigenständigen Container oder innerhalb eines Pods) und benutzerdefinierte DNS-Einstellungen benötigen (z. B. für Tailscale MagicDNS, Unternehmensnetzwerke oder andere benutzerdefinierte DNS-Konfigurationen), können Sie DNS-Server und Suchdomänen manuell angeben. Weitere Details finden Sie im Installationshandbuch.

## Konfiguration der duplicati-Server (erforderlich) {/* #duplicati-servers-configuration-required */}

Sobald Ihr **duplistatus**-Server einsatzbereit ist, müssen Sie Ihre **Duplicati**-Server so konfigurieren, dass sie Sicherungsprotokolle an **duplistatus** senden, wie im Abschnitt [duplicati-Konfiguration](installation/duplicati-server-configuration.md) des Installationshandbuchs beschrieben. Ohne diese Konfiguration empfängt das Dashboard keine Sicherungsdaten von Ihren Duplicati-Servern.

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
