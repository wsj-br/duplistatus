import { ZoomMermaid } from '@site/src/components/ZoomMermaid';

# Backup-Überwachung {/* #backup-monitoring */}

Die Funktion zur Backup-Überwachung ermöglicht es Ihnen, Sicherungen nachzuverfolgen und Benachrichtigungen zu erhalten, wenn diese überfällig sind. Die Benachrichtigungen können über NTFY oder E-Mail erfolgen.

In der Benutzeroberfläche werden überfällige Backups mit einem Warnsymbol angezeigt. Wenn Sie mit der Maus über das Symbol fahren, werden die Details des überfälligen Backups angezeigt, einschließlich der Zeit des letzten Backups, der erwarteten Backup-Zeit, der Toleranzdauer und der erwarteten nächsten Backup-Zeit.

## Überfälliges Backup Prüfprozess {/* #overdue-check-process */}

**Funktionsweise:**

| **Schritt** | **Wert**                  | **Beschreibung**                                   | **Beispiel**        |
|:--------:|:---------------------------|:--------------------------------------------------|:-------------------|
|    1     | **Letztes Backup**            | Der Zeitstempel der letzten erfolgreichen Sicherung.      | `2024-01-01 08:00` |
|    2     | **Erwartetes Intervall**      | Die konfigurierte Sicherungshäufigkeit.                  | `1 day`            |
|    3     | **Berechnete nächste Sicherung** | **Letztes Backup** + **Erwartetes Intervall**           | `2024-01-02 08:00` |
|    4     | **Toleranz**              | Der konfigurierte Kulanzzeitraum (zusätzliche erlaubte Zeit). | `1 hour`           |
|    5     | **Erwartete nächste Sicherung**   | **Berechnete nächste Sicherung** + **Toleranz**        | `2024-01-02 09:00` |

Eine Sicherung gilt als **überfällig**, wenn die aktuelle Zeit nach der Zeit für die **Nächste erwartete Sicherung** liegt.

<ZoomMermaid>

```mermaid
gantt
    title Backup Schedule Timeline with Tolerance
    dateFormat  YYYY-MM-DD HH:mm
    axisFormat %m/%d %H:%M

    Last Backup Received    :done, last-backup, 2024-01-01 08:00, 0.5h

    Interval                :active, interval, 2024-01-01 08:00, 24h
    Calculated Next Backup                :milestone, expected, 2024-01-02 08:00, 0h
    Tolerance Period        :active, tolerance period, 2024-01-02 08:00, 1h

    Expected Next Backup               :milestone, adjusted, 2024-01-02 09:00, 0h

    Check 1 : milestone, deadline, 2024-01-01 21:00, 0h
    Check 2 : milestone, deadline, 2024-01-02 08:30, 0h
    Check 3 : milestone, deadline, 2024-01-02 10:00, 0h

```

</ZoomMermaid>

**Beispiele basierend auf der obigen Zeitleiste:**

- Bei `2024-01-01 21:00` (🔹Check 1) ist die Sicherung **fristgerecht**.
- Bei `2024-01-02 08:30` (🔹Check 2) ist die Sicherung **fristgerecht**, da sie sich noch innerhalb des Toleranzzeitraums befindet.
- Bei `2024-01-02 10:00` (🔹Check 3) ist die Sicherung **überfällig**, da dies nach der **Zeit** für die nächste erwartete Sicherung ist.

## Periodische Prüfungen {/* #periodic-checks */}

**duplistatus** führt in konfigurierbaren Abständen regelmäßige Prüfungen auf Überfällige Backups durch. Das Standard-Intervall beträgt 10 Minuten, Sie können es jedoch unter [Einstellungen → Backup-Überwachung](settings/backup-monitoring-settings.md) Konfigurieren.

## Automatische Konfiguration {/* #automatic-configuration */}

Wenn Sie Backup-Protokolle von einem duplicati-Server sammeln, führt **duplistatus** automatisch folgende Schritte aus:

- Extrahiert den Backup-Zeitplan aus der duplicati-Konfiguration
- Aktualisiert die Intervalle der Backup-Überwachung, damit diese exakt übereinstimmen
- Synchronisiert die Zulässige Wochentage und geplanten Zeiten
- Behält Ihre Benachrichtigungseinstellungen bei

:::tip Backup-Überwachung
Um optimale Ergebnisse zu erzielen, sollten Sie nach dem Ändern der Backup-Intervalle in Ihrem duplicati-Server die Backup-Protokolle sammeln. Dies stellt sicher, dass **duplistatus** mit Ihrer Aktuell-Konfiguration synchronisiert bleibt.
:::

Lesen Sie den Abschnitt [Backup-Überwachung-Einstellungen](settings/backup-monitoring-settings.md) für detaillierte Konfigurationsoptionen.
