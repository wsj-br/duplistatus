# Zeitzone {/* #timezone */}

Datum und Zeit der Benutzeroberfläche der Anwendung werden gemäß den Browsereinstellungen angezeigt. Die Protokollierung verwendet weiterhin die Umgebungsvariable `TZ`. Benachrichtigungen zur Täglichen Zusammenfassung verwenden die IANA-Zeitzone, die unter [Einstellungen → Tägliche Zusammenfassung](../user-guide/settings/daily-summary-settings.md) gespeichert ist, nicht `TZ`. Andere Zeitstempel für Benachrichtigungen, die keine Tägliche Zusammenfassung sind, folgen weiterhin `TZ`.

Der Standardwert ist `TZ=Europe/London`, falls diese Umgebungsvariable Nicht festgelegt ist.

:::note
Die Einstellungen für Sprache und Gebietsschema (Zahlen- und Datumsformate) für Benachrichtigungen können unter [Einstellungen → Vorlagen](../user-guide/settings/notification-templates.md) konfiguriert werden.
:::

## Konfigurieren der Zeitzone {/* #configuring-the-timezone */}

Datum und Zeit der Benutzeroberfläche der Anwendung werden gemäß den Browsereinstellungen angezeigt. Die Protokollierung verwendet weiterhin die Umgebungsvariable `TZ`. Benachrichtigungen zur Täglichen Zusammenfassung verwenden die IANA-Zeitzone, die unter [Einstellungen → Tägliche Zusammenfassung](../user-guide/settings/daily-summary-settings.md) gespeichert ist, nicht `TZ`. Andere Zeitstempel für Benachrichtigungen, die keine Tägliche Zusammenfassung sind, folgen weiterhin `TZ`.

Der Standardwert ist `TZ=Europe/London`, falls diese Umgebungsvariable Nicht festgelegt ist.

Um beispielsweise die Zeitzone auf São Paulo zu ändern, fügen Sie diese Zeilen zur `compose.yml` im Verzeichnis `duplistatus` Hinzufügen:

```yaml
environment:
  - TZ=America/Sao_Paulo
```

oder übergeben Sie die Umgebungsvariable in der Befehlszeile (Docker oder Podman):

```bash
  --env TZ=America/Sao_Paulo
```

### Verwendung Ihrer Linux-Konfiguration {/* #using-your-linux-configuration */}

Um die Konfiguration Ihres Linux-Hosts zu erhalten, können Sie Folgendes ausführen:

```bash
echo TZ=\"$(</etc/timezone)\"
```

### Liste der Zeitzonen {/* #list-of-timezones */}

Eine Liste der Zeitzonen finden Sie hier: [Wikipedia: Liste der tz-Datenbank-Zeitzonen](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)
