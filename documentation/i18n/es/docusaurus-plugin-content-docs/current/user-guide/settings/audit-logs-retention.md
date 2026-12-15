# Retención del registro de auditoría {/* #audit-log-retention */}

Configurar cuánto tiempo se conservan los registros de auditoría antes de su limpieza automática.

![Retención del registro de auditoría](../../assets/screen-settings-audit-retention.png)

| Configuración | Descripción | Valor predeterminado |
|:-------|:-----------|:-------------|
| **Retención (días)** | Número de días para conservar los registros de auditoría antes de la eliminación automática | **90 días** |

## Configuración de retención {/* #retention-settings */}

- **Rango**: de 30 a 365 días
- **Limpieza automática**: Se ejecuta diariamente a las 02:00 UTC (no configurable)
- **Limpieza manual**: Disponible a través de la API para administradores (consulte [Cleanup Audit Logs](../../api-reference/administration-apis.md#cleanup-audit-logs---apiaudit-logcleanup))
