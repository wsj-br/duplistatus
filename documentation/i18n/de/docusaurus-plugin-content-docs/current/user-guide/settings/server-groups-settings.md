# Servergruppen {/* #server-groups */}

Administratoren verwalten Gruppen unter **Einstellungen → Servergruppen**. Jeder Server gehört zu einer Gruppe oder bleibt **Nicht gruppiert**. Dieselben Gruppen filtern das Dashboard, schränken einen Benutzer ein und können eine Tägliche Zusammenfassung senden.

![Servergruppen](../../assets/screen-settings-server-groups.png)

## Server anzeigen und verschieben {/* #view-and-move-servers */}

Die Seite listet jede Gruppe auf, einschließlich leerer Gruppen und **Nicht gruppiert**. Erweitern Sie eine Gruppe, um einzelne Server zu sehen und auszuwählen. Ein Gruppen-Kontrollkästchen wählt jeden Server in dieser Gruppe aus, auch wenn sie eingeklappt ist. **Alle auswählen** wählt jeden Server aus, einschließlich nicht gruppierter Server und Server in eingeklappten Gruppen. **Neue Gruppe** und **Gruppe erstellen** befinden sich in derselben Zeile, mit einer größeren Lücke nach **Ausgewählte verschieben nach…**. Ein Gruppen-Kontrollkästchen zeigt eine gemischte Markierung an, wenn nur einige seiner Server ausgewählt sind.

Ziehen Sie einen Server an seinem Griff auf eine Gruppenüberschrift. Eine eingeklappte Gruppe ist weiterhin ein Ziel für das Ablegen. Das Ziehen eines ausgewählten Servers verschiebt die gesamte Auswahl. Das Ziehen eines Servers, der nicht ausgewählt ist, verschiebt nur diesen Server. Das Ablegen der Auswahl dort, wo diese Server bereits hingehören, bewirkt nichts. **Ausgewählte verschieben nach…** ist die Liste der Gruppen. Die Auswahl einer Gruppe öffnet dieselbe Bestätigung wie beim Ziehen. Es werden keine Änderungen geschrieben, bis Sie bestätigen, sodass eine falsche Gruppe dort abgebrochen werden kann.

Die Bestätigung listet auf, wer Zugriff erhält oder verliert, einschließlich des Zugriffs auf den bestehenden Backup-Verlauf, welche Daily Summaries sich ändern und ob Read-API-Schlüssel diese Server erhalten oder verlieren. Die E-Mail-Empfänger für Backups der Zielgruppe ersetzen die Empfänger der vorherigen Gruppe. Empfänger, die auf dem Server oder im Backup-Job konfiguriert sind, bleiben bestehen. Es wird nichts geschrieben, bis Sie dies bestätigen. Wenn sich die Mitgliedschaft nach der Vorschau geändert hat, wird der Vorgang abgelehnt und Sie müssen ihn erneut prüfen.

## Gruppen-Aktionen {/* #group-actions */}

Jede benannte Gruppe hat neben ihrem Namen Symbole zum Umbenennen, für Backup-E-Mail und zum Löschen. Beim Löschen einer Gruppe werden die Server aus der Gruppierung entfernt und ihr Backup-Verlauf bleibt erhalten. Benutzer, die auf diese Gruppe beschränkt waren, sehen keine Server, bis ein Administrator ihnen wieder Zugriff zuweist. Eine aktivierte Tägliche Zusammenfassung für diese Gruppe wird beendet, frühere Zustellungen bleiben jedoch erhalten. Lese- und Hochlade-API-Schlüssel, die für diese Gruppe erstellt wurden, werden deaktiviert und nicht in Schlüssel für jeden einzelnen Server umgewandelt.

**E-Mail-Empfänger für Backups** sind von der Empfängerliste für die Tägliche Zusammenfassung getrennt. Die hier eingetragenen Adressen werden zu berechtigten E-Mails über Sicherungsergebnisse und überfällige Sicherungen hinzugefügt, zusammen mit den Empfängern, die bereits für diesen Server oder Job konfiguriert sind. An dieselbe Adresse wird eine Kopie gesendet. Eine leere Liste ändert nichts. NTFY bleibt unverändert.

## Server-Seite {/* #servers-page */}

**Einstellungen → Server** listet Server unter ihrer jeweiligen Gruppe auf, sobald eine Gruppe einen Server enthält. **Servergruppen verwalten**, neben **Änderungen speichern**, öffnet diese Seite.
