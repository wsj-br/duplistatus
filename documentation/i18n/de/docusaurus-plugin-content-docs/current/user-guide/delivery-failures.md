# Zustellungsfehler {/* #delivery-failures */}

Eine <IconButton icon="lucide:siren" tone="alert" />-Schaltfläche mit einem dezenten roten Farbton erscheint in der [Application Toolbar](overview.md#application-toolbar) für Administratoren, während die E-Mail- oder NTFY-Zustellung fehlschlägt. Sie bleibt ausgeblendet, wenn beide Kanäle einwandfrei funktionieren, und wird auf der Anmeldeseite nicht angezeigt. Reguläre Benutzer sehen sie nicht.

![Zustellungsfehler](../assets/screen-delivery-failures.png)

Öffnen Sie die Schaltfläche für eine Karte pro fehlerhaftem Kanal (E-Mail, NTFY), nicht eine Zeile für jeden Überwachungseintrag. Jede Karte zeigt:

- Den Fehler und einen monospaced **Ursprünglicher Fehler**, wenn die SMTP-Antwort protokolliert wurde
- Den SMTP-Host oder das NTFY-Thema
- Die Zeit des letzten Fehlers
- Wie viele Zustellungen seit dem letzten Erfolg oder seitdem Sie diesen Kanal zuletzt gelöscht haben, fehlgeschlagen sind

**E-Mail-Einstellungen öffnen** führt zu [Einstellungen → E-Mail](settings/email-settings.md). **NTFY-Einstellungen öffnen** führt zu [Einstellungen → NTFY](settings/ntfy-settings.md).

**Schließen** schließt nur das Panel. **Löschen** blendet die aufgelisteten Kanäle aus, bis ein neuerer Fehler protokolliert wird, selbst wenn der Fehlertext identisch ist. Eine spätere erfolgreiche Zustellung hält die Schaltfläche ausgeblendet. Dies umfasst `email_sent`, `notification_sent` und einen erfolgreichen Versand der [Täglichen Zusammenfassung](settings/daily-summary-settings.md) für diesen Kanal.
