# Aufbewahrung der Audit-Protokolle {/* #audit-log-retention */}

Konfigurieren Sie, wie lange Überwachungsprotokolle vor der automatischen Bereinigung aufbewahrt werden.

![Aufbewahrung der Audit-Protokolle](../../assets/screen-settings-audit-retention.png)

| Einstellung | Beschreibung | Standardwert |
|:-------|:-----------|:-------------|
| **Aufbewahrung (Tage)** | Anzahl der Tage, für die Überwachungsprotokolle vor der automatischen Löschung aufbewahrt werden | **90 Tage** |

## Einstellungen zur Aufbewahrung {/* #retention-settings */}

- **Bereich**: 30 bis 365 Tage
- **Automatische Bereinigung**: Wird täglich um 02:00 UTC ausgeführt (nicht konfigurierbar)
- **Manuelle Bereinigung**: Verfügbar über API für Administratoren (siehe [Cleanup Audit Logs](../../api-reference/administration-apis.md#cleanup-audit-logs---apiaudit-logcleanup))
